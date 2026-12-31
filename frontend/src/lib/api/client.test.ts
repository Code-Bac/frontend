import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import i18n from '../../i18n';
import { server } from '../../mocks/server';
import {
  apiRequest,
  encodePathSegment,
  getAccessToken,
  onRateLimit,
  onSessionExpired,
  setAccessToken,
} from './client';
import { parentApi } from '../../features/parent/api/parentApi';
import { studentApi } from '../../features/student/api/studentApi';
import { getApiErrorMessage, getApiErrorMessageDescriptor } from './errorMessages';
import { ApiError } from './types';

describe('API client & error handling', () => {
  it('refreshes an expired token on 401 and replays the original request with the new token', async () => {
    setAccessToken('expired-token');
    const seenAuthHeaders: Array<string | null> = [];

    server.use(
      http.get('*/api/v1/protected-item', ({ request }) => {
        const auth = request.headers.get('Authorization');
        seenAuthHeaders.push(auth);
        if (auth === 'Bearer fresh-token') {
          return HttpResponse.json({ ok: true, id: 42 }, { status: 200 });
        }
        return HttpResponse.json({ code: 'INVALID_CREDENTIALS' }, { status: 401 });
      }),
      http.post('*/api/v1/auth/refresh', () => {
        return HttpResponse.json({ accessToken: 'fresh-token' }, { status: 200 });
      }),
    );

    const data = await apiRequest<{ ok: boolean; id: number }>('/protected-item');
    expect(data).toEqual({ ok: true, id: 42 });
    expect(seenAuthHeaders).toEqual(['Bearer expired-token', 'Bearer fresh-token']);
    expect(getAccessToken()).toBe('fresh-token');
  });

  it('triggers onSessionExpired when the replayed request still returns 401', async () => {
    setAccessToken('expired-token');
    const expiredSpy = vi.fn();
    const unsub = onSessionExpired(expiredSpy);

    server.use(
      http.get('*/api/v1/always-unauthorized', () => {
        return HttpResponse.json({ code: 'INVALID_CREDENTIALS' }, { status: 401 });
      }),
      http.post('*/api/v1/auth/refresh', () => {
        return HttpResponse.json({ accessToken: 'still-rejected' }, { status: 200 });
      }),
    );

    await expect(apiRequest('/always-unauthorized')).rejects.toMatchObject({
      status: 401,
      code: 'INVALID_CREDENTIALS',
    });
    expect(expiredSpy).toHaveBeenCalledTimes(1);
    expect(getAccessToken()).toBeNull();
    unsub();
  });

  it('triggers onSessionExpired when refresh fails on 401', async () => {
    setAccessToken('stale-token');
    const expiredSpy = vi.fn();
    const unsub = onSessionExpired(expiredSpy);

    server.use(
      http.get('*/api/v1/needs-auth', () => {
        return HttpResponse.json({ code: 'INVALID_CREDENTIALS' }, { status: 401 });
      }),
      http.post('*/api/v1/auth/refresh', () => {
        return HttpResponse.json({ code: 'INVALID_CREDENTIALS' }, { status: 401 });
      }),
    );

    await expect(apiRequest('/needs-auth')).rejects.toBeInstanceOf(ApiError);
    expect(expiredSpy).toHaveBeenCalledTimes(1);
    expect(getAccessToken()).toBeNull();
    unsub();
  });

  it('throws NETWORK_ERROR when fetch rejects initially or on replayed 401 retry', async () => {
    server.use(http.get('*/api/v1/network-down', () => HttpResponse.error()));
    await expect(apiRequest('/network-down')).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });

    let callCount = 0;
    server.use(
      http.get('*/api/v1/replay-network-down', () => {
        callCount += 1;
        if (callCount === 1) {
          return HttpResponse.json({ code: 'INVALID_CREDENTIALS' }, { status: 401 });
        }
        return HttpResponse.error();
      }),
      http.post('*/api/v1/auth/refresh', () => {
        return HttpResponse.json({ accessToken: 'fresh-token' }, { status: 200 });
      }),
    );

    await expect(apiRequest('/replay-network-down')).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
  });

  it('handles 429 rate limits with Retry-After, default 30s fallback, and skips ACCOUNT_LOCKED', async () => {
    const rateSpy = vi.fn();
    const unsub = onRateLimit(rateSpy);

    server.use(
      http.post('*/api/v1/rate-with-header', () =>
        HttpResponse.json(
          { code: 'RATE_LIMITED' },
          { status: 429, headers: { 'Retry-After': '18' } },
        ),
      ),
      http.post('*/api/v1/rate-no-header', () =>
        HttpResponse.json({ code: 'RATE_LIMITED' }, { status: 429 }),
      ),
      http.post('*/api/v1/locked-429', () =>
        HttpResponse.json(
          { code: 'ACCOUNT_LOCKED' },
          { status: 429, headers: { 'Retry-After': '45' } },
        ),
      ),
    );

    await expect(apiRequest('/rate-with-header', { method: 'POST' })).rejects.toMatchObject({
      status: 429,
      code: 'RATE_LIMITED',
      retryAfterSeconds: 18,
    });
    expect(rateSpy).toHaveBeenLastCalledWith(18);

    await expect(apiRequest('/rate-no-header', { method: 'POST' })).rejects.toMatchObject({
      status: 429,
      code: 'RATE_LIMITED',
      retryAfterSeconds: undefined,
    });
    expect(rateSpy).toHaveBeenLastCalledWith(30);

    const callsBeforeLock = rateSpy.mock.calls.length;
    await expect(apiRequest('/locked-429', { method: 'POST' })).rejects.toMatchObject({
      status: 429,
      code: 'ACCOUNT_LOCKED',
      retryAfterSeconds: 45,
    });
    expect(rateSpy).toHaveBeenCalledTimes(callsBeforeLock);
    unsub();
  });

  it('maps plain 503 to SERVICE_UNAVAILABLE while preserving specific 503 ProblemDetails codes', async () => {
    server.use(
      http.get('*/api/v1/service-down', () => new HttpResponse(null, { status: 503 })),
      http.get('*/api/v1/ai-down', () =>
        HttpResponse.json({ code: 'AI_UNAVAILABLE' }, { status: 503 }),
      ),
    );

    await expect(apiRequest('/service-down')).rejects.toMatchObject({
      status: 503,
      code: 'SERVICE_UNAVAILABLE',
    });

    await expect(apiRequest('/ai-down')).rejects.toMatchObject({
      status: 503,
      code: 'AI_UNAVAILABLE',
    });
  });

  it('resolves ProblemDetails error codes to EN and AR messages', async () => {
    const prevLang = i18n.language;
    try {
      await i18n.changeLanguage('en');
      const enMsg = getApiErrorMessage(new ApiError({ status: 503, code: 'SERVICE_UNAVAILABLE' }));
      expect(enMsg).toMatch(/temporarily unavailable/i);

      await i18n.changeLanguage('ar');
      const arMsg = getApiErrorMessage(new ApiError({ status: 503, code: 'SERVICE_UNAVAILABLE' }));
      expect(arMsg).toMatch(/مش متاحة/);

      const fallback = getApiErrorMessage(
        new ApiError({ status: 400, code: 'UNMAPPED_CODE_XYZ', detail: 'Custom server detail' }),
      );
      expect(fallback).toBe('Custom server detail');

      const longDetail = getApiErrorMessage(
        new ApiError({ status: 400, code: 'UNMAPPED_CODE_XYZ', detail: 'x'.repeat(500) }),
      );
      expect(longDetail.length).toBeLessThanOrEqual(300);

      const runtimeErrMsg = getApiErrorMessage(new TypeError('Cannot read properties of undefined'));
      expect(runtimeErrMsg).not.toContain('Cannot read properties');
      expect(getApiErrorMessageDescriptor(new TypeError('Internal boom'))).toEqual({
        type: 'translation',
        key: 'errors:UNKNOWN_ERROR',
      });
    } finally {
      await i18n.changeLanguage(prevLang || 'en');
    }
  });

  it('encodes valid path segments and rejects path traversal or delimiter injection', () => {
    expect(encodePathSegment('lesson-123')).toBe('lesson-123');
    expect(encodePathSegment('id with space')).toBe('id%20with%20space');
    expect(() => encodePathSegment('')).toThrow();
    expect(() => encodePathSegment('   ')).toThrow();
    expect(() => encodePathSegment('.')).toThrow();
    expect(() => encodePathSegment('..')).toThrow();
    expect(() => encodePathSegment('../admin/users')).toThrow();
    expect(() => encodePathSegment('a/b')).toThrow();
    expect(() => encodePathSegment('a\\b')).toThrow();
    expect(() => encodePathSegment('abc\u0000def')).toThrow();
    expect(() => studentApi.getLesson('../admin/users')).toThrow();
    expect(() => parentApi.getStudentDashboard('1/../2')).toThrow();
  });

  it('rejects protocol-relative and absolute URLs passed to apiRequest', async () => {
    await expect(apiRequest('//evil.com/steal')).rejects.toThrow(/Invalid API path/i);
    await expect(apiRequest('https://evil.com/steal')).rejects.toThrow(/Invalid API path/i);
  });

  it('attaches X-Requested-With on state-changing requests and token refresh', async () => {
    let seenPostHeader: string | null = null;
    let seenRefreshHeader: string | null = null;

    server.use(
      http.post('*/api/v1/csrf-test', ({ request }) => {
        seenPostHeader = request.headers.get('X-Requested-With');
        return HttpResponse.json({ ok: true });
      }),
      http.get('*/api/v1/csrf-refresh-trigger', ({ request }) => {
        if (request.headers.get('Authorization') === 'Bearer next-tok') {
          return HttpResponse.json({ ok: true });
        }
        return HttpResponse.json({ code: 'INVALID_CREDENTIALS' }, { status: 401 });
      }),
      http.post('*/api/v1/auth/refresh', ({ request }) => {
        seenRefreshHeader = request.headers.get('X-Requested-With');
        return HttpResponse.json({ accessToken: 'next-tok' });
      }),
    );

    await apiRequest('/csrf-test', { method: 'POST', body: { a: 1 } });
    expect(seenPostHeader).toBe('XMLHttpRequest');

    setAccessToken('old-tok');
    await apiRequest('/csrf-refresh-trigger');
    expect(seenRefreshHeader).toBe('XMLHttpRequest');
  });

  it('aborts hung requests when timeoutMs elapses', async () => {
    server.use(
      http.get('*/api/v1/very-slow', async () => {
        await new Promise((resolve) => setTimeout(resolve, 250));
        return HttpResponse.json({ ok: true });
      }),
    );

    await expect(apiRequest('/very-slow', { timeoutMs: 30 })).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
  });
});
