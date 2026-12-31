import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vitest/config';
import { loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const FORBIDDEN_PUBLIC_ENV_PATTERN =
  /(SECRET|PRIVATE|PASSWORD|PASSWD|API_KEY|ACCESS_KEY|CLIENT_SECRET|DATABASE_URL|CONN_STRING|JWT|TOKEN|CREDENTIAL)/i;

const BOOTSTRAP_SCRIPT_REGEX = /(<script id="cb-bootstrap">)([\s\S]*?)(<\/script>)/;

function assertNoSensitivePublicEnvVars(envMap: Record<string, string | undefined>): void {
  const offendingKeys = Object.keys(envMap).filter(
    (key) => key.startsWith('VITE_') && FORBIDDEN_PUBLIC_ENV_PATTERN.test(key),
  );
  if (offendingKeys.length > 0) {
    throw new Error(
      `Security error: Sensitive-looking VITE_* env var(s) detected (${offendingKeys.join(', ')}). ` +
        'VITE_* variables are embedded publicly in client JS bundles and must never hold secrets.',
    );
  }
}

function resolveCspConnectOrigins(rawApiBaseUrl: string | undefined): string[] {
  const trimmed = (rawApiBaseUrl ?? '').trim();
  if (!trimmed) {
    return [];
  }
  if (trimmed.includes('?') || trimmed.includes('#')) {
    throw new Error('Security error: VITE_API_BASE_URL must not contain query strings or fragments.');
  }
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.startsWith('/\\') || trimmed.includes('\\')) {
      throw new Error('Security error: VITE_API_BASE_URL must not be a protocol-relative path.');
    }
    return [];
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Security error: Invalid VITE_API_BASE_URL "${trimmed}".`);
  }
  if (parsed.username || parsed.password) {
    throw new Error('Security error: VITE_API_BASE_URL must not embed credentials.');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error(
      `Security error: Production build VITE_API_BASE_URL must use https:// (got "${parsed.protocol}").`,
    );
  }
  return [parsed.origin];
}

function buildCspPolicy({
  scriptHash,
  connectOrigins,
  includeHttpOnlyDirectives,
}: {
  scriptHash: string;
  connectOrigins: string[];
  includeHttpOnlyDirectives: boolean;
}): string {
  const connectSources = ["'self'", ...connectOrigins].join(' ');
  const directives = [
    "default-src 'self'",
    `script-src 'self' '${scriptHash}'`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    `connect-src ${connectSources}`,
    'frame-src https://www.youtube-nocookie.com',
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];
  if (includeHttpOnlyDirectives) {
    directives.push("frame-ancestors 'none'", 'upgrade-insecure-requests');
  }
  return `${directives.join('; ')};`;
}

function cspAndSecurityHeadersPlugin(rawApiBaseUrl: string | undefined): Plugin {
  let outDir = 'dist';
  let resolvedHttpCsp = '';
  let connectOrigins: string[] = [];

  return {
    name: 'codebac-csp-security-headers',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
      connectOrigins = resolveCspConnectOrigins(rawApiBaseUrl);
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const match = html.match(BOOTSTRAP_SCRIPT_REGEX);
        if (!match) {
          throw new Error(
            'Security error: Missing <script id="cb-bootstrap"> in index.html; cannot compute CSP SHA-256 hash.',
          );
        }

        const normalizedBody = match[2].replace(/\r\n?/g, '\n');
        const scriptHash = `sha256-${crypto
          .createHash('sha256')
          .update(normalizedBody, 'utf8')
          .digest('base64')}`;

        const metaCsp = buildCspPolicy({
          scriptHash,
          connectOrigins,
          includeHttpOnlyDirectives: false,
        });
        resolvedHttpCsp = buildCspPolicy({
          scriptHash,
          connectOrigins,
          includeHttpOnlyDirectives: true,
        });

        const htmlWithNormalizedScript = html.replace(
          BOOTSTRAP_SCRIPT_REGEX,
          () => `${match[1]}${normalizedBody}${match[3]}`,
        );

        const metaTag = `    <meta http-equiv="Content-Security-Policy" content="${metaCsp}" />`;
        return htmlWithNormalizedScript.replace(
          '<meta charset="UTF-8" />',
          () => `<meta charset="UTF-8" />\n${metaTag}`,
        );
      },
    },
    closeBundle() {
      if (!resolvedHttpCsp) {
        throw new Error('Security error: CSP header was not computed during build.');
      }
      const headersPath = path.resolve(process.cwd(), outDir, '_headers');
      if (!fs.existsSync(headersPath)) {
        throw new Error(`Security error: Expected ${headersPath} to be emitted from public/_headers.`);
      }
      const template = fs.readFileSync(headersPath, 'utf8');
      if (!template.includes('__CSP_HEADER__')) {
        throw new Error(
          'Security error: public/_headers is empty or missing the __CSP_HEADER__ placeholder.',
        );
      }
      fs.writeFileSync(
        headersPath,
        template.replaceAll('__CSP_HEADER__', () => resolvedHttpCsp),
        'utf8',
      );
    },
  };
}

function stripMockServiceWorkerPlugin(enableMocks: boolean): Plugin {
  let outDir = 'dist';
  return {
    name: 'codebac-strip-mock-service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      if (enableMocks) return;
      const workerPath = path.resolve(process.cwd(), outDir, 'mockServiceWorker.js');
      if (fs.existsSync(workerPath)) {
        fs.unlinkSync(workerPath);
      }
    },
  };
}

export default defineConfig(({ command, mode }) => {
  const fileEnv = loadEnv(mode, process.cwd(), 'VITE_');
  const mergedEnv = { ...fileEnv, ...process.env };
  assertNoSensitivePublicEnvVars(mergedEnv);

  const enableMocks =
    command === 'serve' || mode === 'test' || mergedEnv.VITE_USE_MOCKS === 'true';

  return {
    base: process.env.VITE_BASE_PATH || '/',
    define: {
      __ENABLE_MOCKS__: JSON.stringify(enableMocks),
    },
    plugins: [
      react(),
      tailwindcss(),
      stripMockServiceWorkerPlugin(enableMocks),
      cspAndSecurityHeadersPlugin(mergedEnv.VITE_API_BASE_URL),
    ],
    preview: {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy':
          'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
        'Cross-Origin-Opener-Policy': 'same-origin',
      },
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 30,
              },
              {
                name: 'router-query',
                test: /[\\/]node_modules[\\/](react-router|react-router-dom|@tanstack[\\/]react-query)[\\/]/,
                priority: 25,
              },
              {
                name: 'i18n-vendor',
                test: /[\\/]node_modules[\\/](i18next|react-i18next)[\\/]/,
                priority: 20,
              },
              {
                name: 'lucide-icons',
                test: /[\\/]node_modules[\\/]lucide-react[\\/]/,
                priority: 20,
              },
              {
                name: 'forms-vendor',
                test: /[\\/]node_modules[\\/](react-hook-form|@hookform|zod)[\\/]/,
                priority: 20,
              },
              {
                name: 'codemirror-vendor',
                test: /[\\/]node_modules[\\/](@codemirror|@lezer)[\\/]/,
                priority: 20,
              },
              {
                name: 'markdown-vendor',
                test: /[\\/]node_modules[\\/](react-markdown|remark-|rehype-|mdast-|micromark|unist-|unified|vfile|hast-)[\\/]/,
                priority: 20,
              },
            ],
          },
        },
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react-router-dom',
        '@tanstack/react-query',
        'react-hook-form',
        '@hookform/resolvers/zod',
        'zod',
        'i18next',
        'react-i18next',
        'lucide-react',
        'react-markdown',
        'remark-gfm',
        '@codemirror/view',
        '@codemirror/state',
        '@codemirror/commands',
        '@codemirror/language',
        '@codemirror/lang-python',
        '@lezer/highlight',
        'msw/browser',
      ],
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      globals: false,
      css: false,
    },
  };
});
