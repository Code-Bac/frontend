import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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
import type { DevPresetRole } from '../../mocks/devSession';

export type { DevPresetRole };

interface AuthContextValue {
  user: UserSummary | null;
  streak: StreakSummary | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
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
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [sessionExpiredOpen, setSessionExpiredOpen] = useState(false);
  const [networkColdStart, setNetworkColdStart] = useState(false);
  const [coldStartOverride, setColdStartOverride] = useState<boolean | null>(null);
  const [offlineOverride, setOfflineOverride] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = await refreshAccessToken();
        if (token && active) {
          const me = await apiRequest<UserSummary>('/users/me', { skipRefresh: true });
          const meta = getLastRefreshMeta();
          let resolvedStreak = meta?.streak ?? null;
          if (!resolvedStreak && me.role === 'Student') {
            try {
              const gam = await apiRequest<{ streak: StreakSummary }>('/gamification/me', {
                skipRefresh: true,
              });
              resolvedStreak = gam.streak ?? null;
            } catch {
              resolvedStreak = null;
            }
          }
          if (active) {
            setUser({ ...me, isFirstLogin: meta?.isFirstLogin ?? me.isFirstLogin });
            setStreak(resolvedStreak);
          }
        }
      } catch {
        // No valid session on initial load.
      } finally {
        if (active) {
          setIsBootstrapping(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return onSessionExpired(() => {
      queryClient.clear();
      setUser(null);
      setStreak(null);
      setSessionExpiredOpen(true);
    });
  }, [queryClient]);

  useEffect(() => {
    return onColdStartChange((isWaking) => {
      setNetworkColdStart(isWaking);
    });
  }, []);

  const setSessionFromLogin = useCallback(
    (res: LoginResponse) => {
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
    try {
      await apiRequest<void>('/auth/logout', { method: 'POST', skipRefresh: true });
    } catch {
      // Clear local memory session regardless of network response.
    } finally {
      setAccessToken(null);
      setUser(null);
      setStreak(null);
      queryClient.clear();
      if (env.useMocks) {
        const { clearDevPresetSession } = await import('../../mocks/devSession');
        await clearDevPresetSession();
      }
    }
  }, [queryClient]);

  const dismissSessionExpired = useCallback(() => {
    setSessionExpiredOpen(false);
  }, []);

  const triggerSessionExpiredPreview = useCallback(() => {
    queryClient.clear();
    setAccessToken(null);
    setUser(null);
    setStreak(null);
    setSessionExpiredOpen(true);
  }, [queryClient]);

  const switchDevRole = useCallback(
    async (preset: DevPresetRole) => {
      if (!env.isDev && !env.useMocks) return;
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

  const value = useMemo(
    () => ({
      user,
      streak,
      isAuthenticated: Boolean(user),
      isBootstrapping,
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
