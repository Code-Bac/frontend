import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(FRONTEND_DIR, '..');
const args = new Set(process.argv.slice(2));
const verifyProdDist = args.has('--verify-prod-dist');

const errors = [];

const FORBIDDEN_TRACKED_FILE_PATTERNS = [
  { label: 'Environment file (.env)', regex: /(?:^|\/)\.env(?:\..+)?$/i, allow: /(?:^|\/)\.env\.(?:example|sample|template)$/i },
  { label: 'Private key or certificate', regex: /\.(?:pem|key|p12|pfx|jks)$/i },
  { label: 'Credentials JSON file', regex: /(?:^|\/)[^/]*credentials[^/]*\.json$/i },
];

const BINARY_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.ico',
  '.svg',
  '.woff',
  '.woff2',
  '.ttf',
  '.otf',
  '.eot',
  '.pdf',
  '.zip',
  '.mp4',
  '.webm',
  '.mp3',
]);

const SECRET_PATTERNS = [
  { label: 'AWS Access Key ID', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { label: 'Google API Key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { label: 'GitHub Token', regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b|\bgithub_pat_[A-Za-z0-9_]{22,}\b/ },
  { label: 'OpenAI/Stripe Secret Key', regex: /\bsk-(?:live|test|proj)-[A-Za-z0-9_-]{20,}\b|\bsk-[A-Za-z0-9]{48}\b/ },
  { label: 'Slack Token', regex: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/ },
  { label: 'PEM Private Key', regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/ },
  { label: 'Hardcoded Bearer JWT', regex: /\bBearer\s+eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/ },
  {
    label: 'Database URI with embedded credentials',
    regex: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^/\s:@]+:[^/\s@]+@[^/\s]+/i,
  },
];

const FORBIDDEN_DOM_SINKS = [
  { label: 'dangerouslySetInnerHTML', regex: /\bdangerouslySetInnerHTML\b/ },
  { label: 'eval()', regex: /\beval\s*\(/ },
  { label: 'new Function()', regex: /\bnew\s+Function\s*\(/ },
  { label: 'innerHTML assignment', regex: /\.innerHTML\s*=/ },
  { label: 'outerHTML assignment', regex: /\.outerHTML\s*=/ },
  { label: 'document.write()', regex: /\bdocument\.write\s*\(/ },
  { label: 'skipHtml={false}', regex: /\bskipHtml\s*=\s*\{\s*false\s*\}/ },
];

function listTrackedFiles() {
  try {
    const out = execFileSync('git', ['ls-files', '-z'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return out.split('\0').filter(Boolean);
  } catch (err) {
    errors.push(`Unable to enumerate tracked git files: ${err.message}`);
    return [];
  }
}

function walkFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

// 1 & 2. Check tracked files for sensitive filenames and hardcoded secrets
const trackedFiles = listTrackedFiles();
for (const relPath of trackedFiles) {
  const normalized = relPath.replace(/\\/g, '/');

  for (const rule of FORBIDDEN_TRACKED_FILE_PATTERNS) {
    if (rule.regex.test(normalized) && !(rule.allow && rule.allow.test(normalized))) {
      errors.push(`Forbidden tracked file (${rule.label}): ${normalized}`);
    }
  }

  if (
    normalized === 'frontend/scripts/security-check.mjs' ||
    normalized.endsWith('package-lock.json') ||
    normalized.endsWith('mockServiceWorker.js')
  ) {
    continue;
  }

  const ext = path.extname(normalized).toLowerCase();
  if (BINARY_EXTENSIONS.has(ext)) continue;

  const absPath = path.join(REPO_ROOT, relPath);
  if (!fs.existsSync(absPath)) continue;

  const content = fs.readFileSync(absPath, 'utf8');
  for (const rule of SECRET_PATTERNS) {
    if (rule.regex.test(content)) {
      errors.push(`Potential secret detected (${rule.label}) in ${normalized}`);
    }
  }
}

// 3. Scan frontend/src for forbidden unsafe DOM/JS sinks
const srcFiles = walkFiles(path.join(FRONTEND_DIR, 'src'));
for (const absPath of srcFiles) {
  const relPath = path.relative(REPO_ROOT, absPath).replace(/\\/g, '/');
  if (!/\.(?:ts|tsx|js|jsx)$/.test(relPath)) continue;
  if (/\.(?:test|spec)\.(?:ts|tsx|js|jsx)$/.test(relPath)) continue;

  const content = fs.readFileSync(absPath, 'utf8');
  for (const sink of FORBIDDEN_DOM_SINKS) {
    if (sink.regex.test(content)) {
      errors.push(`Forbidden DOM/JS sink (${sink.label}) in ${relPath}`);
    }
  }
}

// 4. Optional verification of production dist/ (VITE_USE_MOCKS=false)
if (verifyProdDist) {
  const distDir = path.join(FRONTEND_DIR, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const distWorker = path.join(distDir, 'mockServiceWorker.js');
  const distHeaders = path.join(distDir, '_headers');

  if (!fs.existsSync(distIndex)) {
    errors.push('Production dist/index.html not found. Run VITE_USE_MOCKS=false npm run build first.');
  } else {
    if (fs.existsSync(distWorker)) {
      errors.push('Production dist/ contains mockServiceWorker.js — mocks must be stripped when VITE_USE_MOCKS=false.');
    }

    const html = fs.readFileSync(distIndex, 'utf8');

    // Verify zero inline event handlers (onload=, onclick=, onerror=, etc.)
    if (/\son[a-z]+\s*=/i.test(html)) {
      errors.push('Production dist/index.html contains an inline event handler attribute (on*=), breaking strict CSP.');
    }

    // Verify strict referrer policy
    if (!/<meta\s+name="referrer"\s+content="strict-origin-when-cross-origin"/i.test(html)) {
      errors.push('Production dist/index.html is missing <meta name="referrer" content="strict-origin-when-cross-origin" />.');
    }

    // Verify hash-based CSP meta tag matches the inline bootstrap script exactly
    const cspMatch = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
    const bootstrapMatch = html.match(/<script id="cb-bootstrap">([\s\S]*?)<\/script>/);
    let expectedHash = null;

    if (!bootstrapMatch) {
      errors.push('Production dist/index.html is missing the expected <script id="cb-bootstrap"> block.');
    } else {
      const normalizedScript = bootstrapMatch[1].replace(/\r\n?/g, '\n');
      expectedHash = `sha256-${crypto
        .createHash('sha256')
        .update(normalizedScript, 'utf8')
        .digest('base64')}`;
    }

    // Ensure no unhashed inline <script> tags exist besides #cb-bootstrap
    const scriptTagRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
    for (const match of html.matchAll(scriptTagRegex)) {
      const attrs = match[1] ?? '';
      const body = (match[2] ?? '').trim();
      const hasSrc = /\bsrc\s*=/i.test(attrs);
      const isBootstrap = /\bid\s*=\s*["']cb-bootstrap["']/i.test(attrs);
      if (!hasSrc && !isBootstrap && body.length > 0) {
        errors.push('Production dist/index.html contains an unexpected inline <script> outside #cb-bootstrap.');
      }
    }

    if (!cspMatch) {
      errors.push('Production dist/index.html is missing a Content-Security-Policy meta tag.');
    } else {
      const cspContent = cspMatch[1];
      const scriptSrcMatch = cspContent.match(/script-src\s+([^;]+)/i);
      if (!scriptSrcMatch) {
        errors.push('Production CSP is missing a script-src directive.');
      } else {
        const scriptSrc = scriptSrcMatch[1];
        if (scriptSrc.includes("'unsafe-inline'") || scriptSrc.includes("'unsafe-eval'")) {
          errors.push(`Production CSP script-src must not allow unsafe-inline or unsafe-eval: ${scriptSrc}`);
        }
        if (expectedHash && !scriptSrc.includes(`'${expectedHash}'`)) {
          errors.push(`Production CSP script-src hash mismatch (expected '${expectedHash}').`);
        }
      }
    }

    if (!fs.existsSync(distHeaders)) {
      errors.push('Production dist/_headers file is missing.');
    } else {
      const headersContent = fs.readFileSync(distHeaders, 'utf8').trim();
      if (!headersContent) {
        errors.push('Production dist/_headers file is empty.');
      } else {
        if (headersContent.includes('__CSP_HEADER__')) {
          errors.push('Production dist/_headers still contains unreplaced __CSP_HEADER__ placeholder.');
        }
        const requiredHeaders = [
          'X-Content-Type-Options: nosniff',
          'X-Frame-Options: DENY',
          'Referrer-Policy: strict-origin-when-cross-origin',
          'Permissions-Policy:',
          'Cross-Origin-Opener-Policy: same-origin',
          'Strict-Transport-Security:',
          'Content-Security-Policy:',
          "frame-ancestors 'none'",
        ];
        for (const reqHeader of requiredHeaders) {
          if (!headersContent.includes(reqHeader)) {
            errors.push(`Production dist/_headers is missing required security header directive: ${reqHeader}`);
          }
        }
        if (expectedHash && !headersContent.includes(`'${expectedHash}'`)) {
          errors.push(`Production dist/_headers CSP is missing expected script hash '${expectedHash}'.`);
        }
      }
    }

    const FORBIDDEN_PROD_MOCK_MARKERS = [
      'mockServiceWorker.js',
      'setupWorker',
      'codebac.mockRefreshAccountId',
      'BacStudent@2026',
      'BacAdmin@2026',
    ];
    const assetsDir = path.join(distDir, 'assets');
    for (const assetPath of walkFiles(assetsDir)) {
      if (!assetPath.endsWith('.js')) continue;
      const chunkContent = fs.readFileSync(assetPath, 'utf8');
      const matchedMarker = FORBIDDEN_PROD_MOCK_MARKERS.find((m) => chunkContent.includes(m));
      if (matchedMarker) {
        const relAsset = path.relative(FRONTEND_DIR, assetPath).replace(/\\/g, '/');
        errors.push(`Production JS bundle appears to include MSW/mock code (${matchedMarker}): ${relAsset}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error('\n[security:check] FAILED with the following findings:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `[security:check] PASSED (${trackedFiles.length} tracked files scanned, ${srcFiles.length} src files verified${verifyProdDist ? ', prod dist verified' : ''}).`,
);

