function isMockModeEnabled(): boolean {
  const isDev = String(import.meta.env.DEV) === 'true';
  return (
    import.meta.env.VITE_USE_MOCKS === 'true' ||
    (isDev && import.meta.env.VITE_USE_MOCKS !== 'false')
  );
}

export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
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
