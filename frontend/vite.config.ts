import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vitest/config';
import { loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const FORBIDDEN_PUBLIC_ENV_PATTERN =
  /(SECRET|PRIVATE|PASSWORD|PASSWD|API_KEY|ACCESS_KEY|CLIENT_SECRET|DATABASE_URL|CONN_STRING|JWT)/i;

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
    plugins: [react(), tailwindcss(), stripMockServiceWorkerPlugin(enableMocks)],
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
