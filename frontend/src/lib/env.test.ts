import { describe, expect, it } from 'vitest';
import { resolveSafeApiBaseUrl } from './env';

describe('resolveSafeApiBaseUrl', () => {
  it('defaults to /api/v1 when empty or undefined and strips trailing slashes', () => {
    expect(resolveSafeApiBaseUrl(undefined, false)).toBe('/api/v1');
    expect(resolveSafeApiBaseUrl('', false)).toBe('/api/v1');
    expect(resolveSafeApiBaseUrl('/api/v1/', false)).toBe('/api/v1');
    expect(resolveSafeApiBaseUrl('/', false)).toBe('');
  });

  it('allows https origins without credentials', () => {
    expect(resolveSafeApiBaseUrl('https://api.codebac.eg/api/v1/', false)).toBe(
      'https://api.codebac.eg/api/v1',
    );
  });

  it('allows http://localhost and 127.0.0.1 only in dev mode', () => {
    expect(resolveSafeApiBaseUrl('http://localhost:8000/api/v1/', true)).toBe(
      'http://localhost:8000/api/v1',
    );
    expect(resolveSafeApiBaseUrl('http://127.0.0.1:8000/api/v1', true)).toBe(
      'http://127.0.0.1:8000/api/v1',
    );
    expect(() => resolveSafeApiBaseUrl('http://localhost:8000/api/v1', false)).toThrow();
  });

  it('rejects insecure remote http, protocol-relative URLs, embedded credentials, query/hash, and invalid schemes', () => {
    expect(() => resolveSafeApiBaseUrl('http://api.codebac.eg/api/v1', false)).toThrow();
    expect(() => resolveSafeApiBaseUrl('http://api.codebac.eg/api/v1', true)).toThrow();
    expect(() => resolveSafeApiBaseUrl('//evil.com/api', false)).toThrow();
    expect(() => resolveSafeApiBaseUrl('/\\evil.com/api', false)).toThrow();
    expect(() => resolveSafeApiBaseUrl('https://user:pass@api.codebac.eg/api/v1', false)).toThrow();
    expect(() => resolveSafeApiBaseUrl('/api/v1?x=1', false)).toThrow();
    expect(() => resolveSafeApiBaseUrl('https://api.codebac.eg/api/v1#frag', false)).toThrow();
    expect(() => resolveSafeApiBaseUrl('javascript:alert(1)', false)).toThrow();
  });
});
