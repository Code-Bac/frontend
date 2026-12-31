import { env } from '../env';

const ALLOWED_INTERNAL_PREFIXES = ['/app', '/admin', '/parent', '/reviewer'] as const;
const SAFE_HASH_PATTERN = /^#[A-Za-z0-9\-_.:]+$/;
const DEV_LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      return true;
    }
  }
  return false;
}

function hasPathTraversal(path: string): boolean {
  const candidates = [path];
  try {
    candidates.push(decodeURIComponent(path));
  } catch {
    return true;
  }
  return candidates.some((candidate) => /(?:^|\/|\\)\.\.(?:\/|\\|\?|#|$)/.test(candidate));
}

export interface SafeExternalUrlOptions {
  allowDevHttp?: boolean;
  allowHashOnly?: boolean;
}

/**
 * Validates an untrusted URL before rendering it in `<a href>` or `<img src>`.
 * Allows:
 * - Single-slash app-relative paths (`/path`, rejecting `//`, `/\`, and `..` traversal)
 * - `https:` URLs without embedded credentials
 * - `http://localhost` / `http://127.0.0.1` only when `allowDevHttp` is enabled (defaults to `env.isDev`)
 * - Optional safe in-page `#anchor` fragments when `allowHashOnly` is true
 */
export function getSafeExternalUrl(
  raw: string | null | undefined,
  options: SafeExternalUrlOptions = {},
): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || hasControlChars(trimmed)) return null;

  if (trimmed.startsWith('#')) {
    return options.allowHashOnly && SAFE_HASH_PATTERN.test(trimmed) ? trimmed : null;
  }

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.startsWith('/\\') || trimmed.includes('\\')) {
      return null;
    }
    if (hasPathTraversal(trimmed)) {
      return null;
    }
    return trimmed;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.username || parsed.password) {
    return null;
  }

  const allowDevHttp = options.allowDevHttp ?? env.isDev;
  if (parsed.protocol === 'https:') {
    return parsed.toString();
  }
  if (parsed.protocol === 'http:' && allowDevHttp && DEV_LOCAL_HOSTS.has(parsed.hostname)) {
    return parsed.toString();
  }

  return null;
}

/**
 * Validates an untrusted internal SPA path (e.g., backend notification `actionUrl`)
 * before passing it to React Router `navigate(...)`.
 */
export function getSafeInternalPath(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || hasControlChars(trimmed)) return null;
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return null;
  }
  if (trimmed.includes('\\') || hasPathTraversal(trimmed)) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed, 'https://codebac.internal');
  } catch {
    return null;
  }

  if (parsed.origin !== 'https://codebac.internal') {
    return null;
  }

  const matchesAllowedPrefix = ALLOWED_INTERNAL_PREFIXES.some(
    (prefix) => parsed.pathname === prefix || parsed.pathname.startsWith(`${prefix}/`),
  );
  if (!matchesAllowedPrefix) {
    return null;
  }

  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

