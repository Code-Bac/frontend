import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  apiRequest,
  getLastRefreshMeta,
  onColdStartChange,
  onSessionExpired,
  refreshAccessToken,
  setAccessToken,
} from '../../lib/api/client';
import type { LoginResponse, StreakSummary, UserSummary } from '../../lib/api/types';
import { env } from '../../lib/env';
import {
  AUTH_BROADCAST_CHANNEL,
  broadcastAuthLogout,
  purgeSensitiveClientStorage,
} from '../../lib/security/storage';
import type { DevPresetRole } from '../../mocks/devSession';

export type { DevPresetRole };

const PUBLIC_MARKETING_PATHS = new Set(['/', '/privacy', '/terms']);

// eslint-disable-next-line react-refresh/only-export-components
export function isPublicMarketingPath(
  pathname: string,
  baseUrl = import.meta.env.BASE_URL,
): boolean {
  const normalizedBase = baseUrl && baseUrl !== '/' ? baseUrl.replace(/\/+$/, '') : '';
  let stripped = pathname;
  if (normalizedBase && stripped.startsWith(normalizedBase)) {
    stripped = stripped.slice(normalizedBase.length) || '/';
  }
  const normalized = stripped.length > 1 ? stripped.replace(/\/+$/, '') : stripped;
  return PUBLIC_MARKETING_PATHS.has(normalized);
}

function shouldDeferInitialRefresh(): boolean {
  if (env.useMocks || typeof window === 'undefined') {
    return false;
  }
  return isPublicMarketingPath(window.location.pathname);
}

type BootstrapState = 'idle' | 'loading' | 'done';

interface AuthContextValue {
  user: UserSummary | null;
  streak: StreakSummary | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  hasBootstrapped: boolean;
  ensureAuthBootstrapped: () => void;
  sessionExpiredOpen: boolean;
  coldStartActive: boolean;
  setColdStartOverride: (active: boolean | null) => void;
  offlineOverride: boolean | null;
  setOfflineOverride: (offline: boolean | null) => void;
  setSessionFromLogin: (res: LoginResponse) => void;
  updateUser: (patch: Partial<UserSummary>) => void;
  logout: () => Promise<void>;
  dismissSessionExpired: () => void;
  triggerSessionExpiredPreview: () => void;
  switchDevRole: (preset: DevPresetRole) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<UserSummary | null>(null);
  const [streak, setStreak] = useState<StreakSummary | null>(null);
  const [bootstrapState, setBootstrapState] = useState<BootstrapState>(() =>
    shouldDeferInitialRefresh() ? 'idle' : 'loading',
  );
  const [sessionExpiredOpen, setSessionExpiredOpen] = useState(false);
  const [networkColdStart, setNetworkColdStart] = useState(false);
  const [coldStartOverride, setColdStartOverride] = useState<boolean | null>(null);
  const [offlineOverride, setOfflineOverride] = useState<boolean | null>(null);

  const sessionVersionRef = useRef(0);
  const authChannelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (bootstrapState !== 'loading') {
      return undefined;
    }

    let cancelled = false;
    const seq = sessionVersionRef.current;

    void (async () => {
      try {
        const token = await refreshAccessToken();
        if (token && !cancelled && sessionVersionRef.current === seq) {
          const me = await apiRequest<UserSummary>('/users/me', { skipRefresh: true });
          const meta = getLastRefreshMeta();
          let resolvedStreak = meta?.streak ?? null;
          if (!resolvedStreak && me.role === 'Student' && !cancelled && sessionVersionRef.current === seq) {
            try {
              const gam = await apiRequest<{ streak: StreakSummary }>('/gamification/me', {
                skipRefresh: true,
              });
              resolvedStreak = gam.streak ?? null;
            } catch {
              resolvedStreak = null;
            }
          }
          if (!cancelled && sessionVersionRef.current === seq) {
            setUser({ ...me, isFirstLogin: meta?.isFirstLogin ?? me.isFirstLogin });
            setStreak(resolvedStreak);
          }
        }
      } catch {
        // No valid session on initial load.
      } finally {
        if (!cancelled && sessionVersionRef.current === seq) {
          setBootstrapState('done');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [bootstrapState]);

  const ensureAuthBootstrapped = useCallback(() => {
    setBootstrapState((prev) => (prev === 'idle' ? 'loading' : prev));
  }, []);

  useEffect(() => {
    return onSessionExpired(() => {
      sessionVersionRef.current += 1;
      purgeSensitiveClientStorage();
      queryClient.clear();
      setUser(null);
      setStreak(null);
      setSessionExpiredOpen(true);
    });
  }, [queryClient]);

  useEffect(() => {
    if (typeof BroadcastChannel !== 'function') return undefined;
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(AUTH_BROADCAST_CHANNEL);
      authChannelRef.current = channel;
      channel.onmessage = (event: MessageEvent<{ type?: string }>) => {
        if (event.data?.type === 'LOGOUT') {
          sessionVersionRef.current += 1;
          setAccessToken(null);
          purgeSensitiveClientStorage();
          queryClient.clear();
          setUser(null);
          setStreak(null);
          setSessionExpiredOpen(false);
        }
      };
    } catch {
      return undefined;
    }
    return () => {
      if (authChannelRef.current === channel) {
        authChannelRef.current = null;
      }
      channel?.close();
    };
  }, [queryClient]);

  useEffect(() => {
    return onColdStartChange((isWaking) => {
      setNetworkColdStart(isWaking);
    });
  }, []);

  const setSessionFromLogin = useCallback(
    (res: LoginResponse) => {
      sessionVersionRef.current += 1;
      setBootstrapState('done');
      queryClient.clear();
      setAccessToken(res.accessToken);
      setUser({ ...res.user, isFirstLogin: res.isFirstLogin ?? res.user.isFirstLogin });
      setStreak(res.streak);
      setSessionExpiredOpen(false);
    },
    [queryClient],
  );

  const updateUser = useCallback((patch: Partial<UserSummary>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const logout = useCallback(async () => {
    sessionVersionRef.current += 1;
    try {
      await apiRequest<void>('/auth/logout', { method: 'POST', skipRefresh: true });
    } catch {
      // Clear local memory session regardless of network response.
    } finally {
      setAccessToken(null);
      setUser(null);
      setStreak(null);
      queryClient.clear();
      purgeSensitiveClientStorage();
      if (authChannelRef.current) {
        try {
          authChannelRef.current.postMessage({ type: 'LOGOUT' });
        } catch {
          broadcastAuthLogout();
        }
      } else {
        broadcastAuthLogout();
      }
      if (__ENABLE_MOCKS__ && env.useMocks) {
        const { clearDevPresetSession } = await import('../../mocks/devSession');
        await clearDevPresetSession();
      }
    }
  }, [queryClient]);

  const dismissSessionExpired = useCallback(() => {
    setSessionExpiredOpen(false);
  }, []);

  const triggerSessionExpiredPreview = useCallback(() => {
    sessionVersionRef.current += 1;
    queryClient.clear();
    setAccessToken(null);
    setUser(null);
    setStreak(null);
    setSessionExpiredOpen(true);
  }, [queryClient]);

  const switchDevRole = useCallback(
    async (preset: DevPresetRole) => {
      if (!__ENABLE_MOCKS__ || (!env.isDev && !env.useMocks)) return;
      sessionVersionRef.current += 1;
      setBootstrapState('done');
      setSessionExpiredOpen(false);

      const { activateDevPresetSession, clearDevPresetSession } =
        await import('../../mocks/devSession');

      if (preset === 'guest') {
        setAccessToken(null);
        await clearDevPresetSession();
        setUser(null);
        setStreak(null);
        queryClient.clear();
        return;
      }

      const session = await activateDevPresetSession(preset);
      if (!session) return;

      queryClient.clear();
      setAccessToken(session.accessToken);
      setUser(session.user);
      setStreak(session.streak);
    },
    [queryClient],
  );

  const coldStartActive = coldStartOverride ?? networkColdStart;
  const isBootstrapping = bootstrapState === 'loading';
  const hasBootstrapped = bootstrapState === 'done';

  const value = useMemo(
    () => ({
      user,
      streak,
      isAuthenticated: Boolean(user),
      isBootstrapping,
      hasBootstrapped,
      ensureAuthBootstrapped,
      sessionExpiredOpen,
      coldStartActive,
      setColdStartOverride,
      offlineOverride,
      setOfflineOverride,
      setSessionFromLogin,
      updateUser,
      logout,
      dismissSessionExpired,
      triggerSessionExpiredPreview,
      switchDevRole,
    }),
    [
      user,
      streak,
      isBootstrapping,
      hasBootstrapped,
      ensureAuthBootstrapped,
      sessionExpiredOpen,
      coldStartActive,
      offlineOverride,
      setSessionFromLogin,
      updateUser,
      logout,
      dismissSessionExpired,
      triggerSessionExpiredPreview,
      switchDevRole,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
