import { afterEach, describe, expect, it, vi } from 'vitest';
import { env } from './env';

describe('env flags', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('defaults useMocks and skipEmailVerification to true in dev mode', () => {
    expect(env.useMocks).toBe(true);
    expect(env.skipEmailVerification).toBe(true);
  });

  it('automatically disables both mocks and verification bypass when VITE_USE_MOCKS is false', () => {
    vi.stubEnv('VITE_USE_MOCKS', 'false');
    expect(env.useMocks).toBe(false);
    expect(env.skipEmailVerification).toBe(false);
  });

  it('disables mocks and verification bypass in production builds unless explicitly enabled', () => {
    vi.stubEnv('DEV', false);
    expect(env.useMocks).toBe(false);
    expect(env.skipEmailVerification).toBe(false);

    vi.stubEnv('VITE_USE_MOCKS', 'true');
    expect(env.useMocks).toBe(true);
    expect(env.skipEmailVerification).toBe(true);
  });

  it('respects explicit VITE_SKIP_EMAIL_VERIFICATION overrides', () => {
    vi.stubEnv('VITE_SKIP_EMAIL_VERIFICATION', 'false');
    expect(env.useMocks).toBe(true);
    expect(env.skipEmailVerification).toBe(false);

    vi.stubEnv('VITE_USE_MOCKS', 'false');
    vi.stubEnv('VITE_SKIP_EMAIL_VERIFICATION', 'true');
    expect(env.useMocks).toBe(false);
    expect(env.skipEmailVerification).toBe(true);
  });
});
