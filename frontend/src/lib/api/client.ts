import i18n from '../../i18n';
import { env } from '../env';
import { ApiError, type LoginResponse, type ProblemDetails } from './types';

const DEFAULT_REQUEST_TIMEOUT_MS = 30_000;
const REFRESH_TIMEOUT_MS = 15_000;
const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}

/**
 * Validates and percent-encodes a single REST path segment so untrusted route params
 * cannot perform client-side path traversal (`..`, `/`, `\`) or alter the target endpoint.
 */
export function encodePathSegment(value: string, label = 'id'): string {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (
    !trimmed ||
    trimmed === '.' ||
    trimmed === '..' ||
    trimmed.includes('/') ||
    trimmed.includes('\\') ||
    hasControlChars(trimmed)
  ) {
    throw new Error(`Invalid API path segment for "${label}".`);
  }
  return encodeURIComponent(trimmed);
}

function assertSafeApiPath(rawPath: string): string {
  if (
    typeof rawPath !== 'string' ||
    !rawPath ||
    hasControlChars(rawPath) ||
    rawPath.startsWith('//') ||
    rawPath.includes('://') ||
    rawPath.includes('\\') ||
    /(?:^|\/)\.\.(?:\/|\?|#|$)/.test(rawPath)
  ) {
    throw new Error('Invalid API path: must be a relative endpoint path.');
  }
  return rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const callerSignal = init.signal;

  const onCallerAbort = () => controller.abort();
  if (callerSignal) {
    if (callerSignal.aborted) {
      controller.abort();
    } else {
      callerSignal.addEventListener('abort', onCallerAbort, { once: true });
    }
  }

  const timerId = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timerId);
    if (callerSignal) {
      callerSignal.removeEventListener('abort', onCallerAbort);
    }
  }
}

let inMemoryAccessToken: string | null = null;
let pendingRefresh: Promise<string | null> | null = null;
let lastRefreshMeta: Pick<Partial<LoginResponse>, 'streak' | 'isFirstLogin'> | null = null;

export function getLastRefreshMeta(): Pick<
  Partial<LoginResponse>,
  'streak' | 'isFirstLogin'
> | null {
  return lastRefreshMeta;
}

type SessionExpiredListener = () => void;
type RateLimitListener = (retryAfterSeconds: number) => void;
type ColdStartListener = (isWaking: boolean) => void;
type TokenChangeListener = (token: string | null) => void;

const sessionExpiredListeners = new Set<SessionExpiredListener>();
const rateLimitListeners = new Set<RateLimitListener>();
const coldStartListeners = new Set<ColdStartListener>();
const tokenChangeListeners = new Set<TokenChangeListener>();

let slowRequestCount = 0;

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
  tokenChangeListeners.forEach((cb) => cb(token));
}

export function onSessionExpired(cb: SessionExpiredListener): () => void {
  sessionExpiredListeners.add(cb);
  return () => sessionExpiredListeners.delete(cb);
}

export function triggerSessionExpired(): void {
  setAccessToken(null);
  sessionExpiredListeners.forEach((cb) => cb());
}

export function onRateLimit(cb: RateLimitListener): () => void {
  rateLimitListeners.add(cb);
  return () => rateLimitListeners.delete(cb);
}

export function triggerRateLimit(seconds: number): void {
  rateLimitListeners.forEach((cb) => cb(seconds));
}

export function onColdStartChange(cb: ColdStartListener): () => void {
  coldStartListeners.add(cb);
  return () => coldStartListeners.delete(cb);
}

export function setColdStartActive(active: boolean): void {
  coldStartListeners.forEach((cb) => cb(active));
}

export function onTokenChange(cb: TokenChangeListener): () => void {
  tokenChangeListeners.add(cb);
  return () => tokenChangeListeners.delete(cb);
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuth?: boolean;
  skipRefresh?: boolean;
  idempotencyKey?: string;
  timeoutMs?: number;
}

async function parseProblemDetails(res: Response): Promise<ProblemDetails | null> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('json')) {
    return null;
  }
  try {
    return (await res.json()) as ProblemDetails;
  } catch {
    return null;
  }
}

export async function refreshAccessToken(): Promise<string | null> {
  if (pendingRefresh) {
    return pendingRefresh;
  }
  pendingRefresh = (async () => {
    try {
      const res = await fetchWithTimeout(
        `${env.apiBaseUrl}/auth/refresh`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Accept-Language': i18n.language === 'ar' ? 'ar' : 'en',
            'X-Requested-With': 'XMLHttpRequest',
          },
        },
        REFRESH_TIMEOUT_MS,
      );
      if (!res.ok) {
        setAccessToken(null);
        lastRefreshMeta = null;
        return null;
      }
      const data = (await res.json()) as Partial<LoginResponse>;
      if (data.accessToken) {
        setAccessToken(data.accessToken);
        lastRefreshMeta = {
          streak: data.streak,
          isFirstLogin: data.isFirstLogin,
        };
        return data.accessToken;
      }
      setAccessToken(null);
      lastRefreshMeta = null;
      return null;
    } catch {
      lastRefreshMeta = null;
      return null;
    } finally {
      pendingRefresh = null;
    }
  })();
  return pendingRefresh;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    body,
    skipAuth = false,
    skipRefresh = false,
    idempotencyKey,
    timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
    headers,
    ...rest
  } = options;

  const normalizedPath = assertSafeApiPath(path);
  const url = `${env.apiBaseUrl}${normalizedPath}`;
  const method = (rest.method ?? 'GET').toUpperCase();

  const makeHeaders = (token: string | null): Headers => {
    const h = new Headers(headers);
    h.set('Accept-Language', i18n.language === 'ar' ? 'ar' : 'en');
    if (STATE_CHANGING_METHODS.has(method)) {
      h.set('X-Requested-With', 'XMLHttpRequest');
    }
    if (body !== undefined && !(body instanceof FormData)) {
      h.set('Content-Type', 'application/json');
    }
    if (idempotencyKey) {
      h.set('Idempotency-Key', idempotencyKey);
    }
    if (!skipAuth && token) {
      h.set('Authorization', `Bearer ${token}`);
    }
    return h;
  };

  let markedSlow = false;
  const slowTimer = window.setTimeout(() => {
    markedSlow = true;
    slowRequestCount += 1;
    if (slowRequestCount === 1) {
      setColdStartActive(true);
    }
  }, 2500);

  const execute = async (token: string | null): Promise<Response> => {
    return fetchWithTimeout(
      url,
      {
        ...rest,
        credentials: 'include',
        headers: makeHeaders(token),
        body:
          body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
      },
      timeoutMs,
    );
  };

  try {
    let res: Response;
    try {
      res = await execute(getAccessToken());
    } catch {
      throw new ApiError({
        status: 0,
        code: 'NETWORK_ERROR',
      });
    }

    const isAuthAttempt =
      normalizedPath.startsWith('/auth/login') ||
      normalizedPath.startsWith('/auth/refresh') ||
      normalizedPath.startsWith('/auth/register') ||
      normalizedPath.startsWith('/auth/verify-email') ||
      normalizedPath.startsWith('/auth/forgot-password') ||
      normalizedPath.startsWith('/auth/reset-password');

    if (res.status === 401 && !skipRefresh && !isAuthAttempt) {
      const nextToken = await refreshAccessToken();
      if (nextToken) {
        try {
          res = await execute(nextToken);
        } catch {
          throw new ApiError({ status: 0, code: 'NETWORK_ERROR' });
        }
        if (res.status === 401) {
          triggerSessionExpired();
        }
      } else {
        triggerSessionExpired();
      }
    }

    if (!res.ok) {
      const problem = await parseProblemDetails(res);
      const retryHeader = res.headers.get('Retry-After');
      const parsedRetry = retryHeader ? Number.parseInt(retryHeader, 10) : undefined;
      const validRetry =
        typeof parsedRetry === 'number' && !Number.isNaN(parsedRetry) && parsedRetry > 0
          ? parsedRetry
          : undefined;

      const defaultCode =
        res.status === 403
          ? 'FORBIDDEN'
          : res.status === 429
            ? 'RATE_LIMITED'
            : res.status === 503
              ? 'SERVICE_UNAVAILABLE'
              : 'UNKNOWN_ERROR';

      const code = problem?.code || defaultCode;

      if (res.status === 429 && code !== 'ACCOUNT_LOCKED') {
        triggerRateLimit(validRetry ?? 30);
      }

      throw new ApiError({
        status: res.status,
        code,
        detail: problem?.detail,
        errors: problem?.errors,
        retryAfterSeconds: validRetry,
        correlationId: problem?.correlationId || res.headers.get('X-Correlation-Id') || undefined,
      });
    }

    if (res.status === 204) {
      return undefined as T;
    }

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('json')) {
      return (await res.json()) as T;
    }
    return (await res.text()) as T;
  } finally {
    window.clearTimeout(slowTimer);
    if (markedSlow) {
      slowRequestCount = Math.max(0, slowRequestCount - 1);
      if (slowRequestCount === 0) {
        setColdStartActive(false);
      }
    }
  }
}
