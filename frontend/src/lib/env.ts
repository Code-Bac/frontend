const DEV_LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}

/**
 * Validates and normalizes `VITE_API_BASE_URL` so credentials and Bearer tokens
 * are never sent over insecure remote HTTP or protocol-relative URLs.
 */
export function resolveSafeApiBaseUrl(raw: string | undefined, isDev: boolean): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return '/api/v1';
  }
  if (hasControlChars(trimmed)) {
    throw new Error('Invalid VITE_API_BASE_URL: contains control characters.');
  }
  if (trimmed.includes('?') || trimmed.includes('#')) {
    throw new Error('Invalid VITE_API_BASE_URL: query strings and fragments are forbidden.');
  }

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.startsWith('/\\') || trimmed.includes('\\')) {
      throw new Error('Invalid VITE_API_BASE_URL: protocol-relative or backslash paths are forbidden.');
    }
    if (/(?:^|\/)\.\.(?:\/|$)/.test(trimmed)) {
      throw new Error('Invalid VITE_API_BASE_URL: path traversal segments are forbidden.');
    }
    // Strip trailing slashes so bare "/" becomes "" (preventing "//path" protocol-relative URLs).
    return trimmed.replace(/\/+$/, '');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid VITE_API_BASE_URL: "${trimmed}" is not a valid URL or relative path.`);
  }

  if (parsed.username || parsed.password) {
    throw new Error('Invalid VITE_API_BASE_URL: embedded URL credentials are forbidden.');
  }

  const isHttps = parsed.protocol === 'https:';
  const isAllowedDevLocalHttp =
    isDev && parsed.protocol === 'http:' && DEV_LOCAL_HOSTS.has(parsed.hostname);

  if (!isHttps && !isAllowedDevLocalHttp) {
    throw new Error(
      `Insecure VITE_API_BASE_URL protocol "${parsed.protocol}" for host "${parsed.hostname}". Use https:// in production.`,
    );
  }

  return parsed.toString().replace(/\/+$/, '');
}

function isMockModeEnabled(): boolean {
  const isDev = String(import.meta.env.DEV) === 'true';
  return (
    import.meta.env.VITE_USE_MOCKS === 'true' ||
    (isDev && import.meta.env.VITE_USE_MOCKS !== 'false')
  );
}

export const env = {
  apiBaseUrl: resolveSafeApiBaseUrl(import.meta.env.VITE_API_BASE_URL, Boolean(import.meta.env.DEV)),
  get useMocks(): boolean {
    return isMockModeEnabled();
  },
  isDev: import.meta.env.DEV,
  /** Temporary bypass while email verification is deferred until backend integration. */
  get skipEmailVerification(): boolean {
    if (import.meta.env.VITE_SKIP_EMAIL_VERIFICATION === 'true') return true;
    if (import.meta.env.VITE_SKIP_EMAIL_VERIFICATION === 'false') return false;
    return isMockModeEnabled();
  },
} as const;
