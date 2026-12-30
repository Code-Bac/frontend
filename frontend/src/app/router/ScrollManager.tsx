import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const SCROLL_STATE_KEY = 'codebac.scrollState';
const SCROLL_RESTORE_FLAG_KEY = 'codebac.restoreScroll';

interface SavedScrollState {
  routeKey: string;
  y: number;
}

function readSavedScroll(): SavedScrollState | null {
  try {
    const raw = window.sessionStorage.getItem(SCROLL_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedScrollState>;
    if (typeof parsed.routeKey === 'string' && typeof parsed.y === 'number' && parsed.y >= 0) {
      return { routeKey: parsed.routeKey, y: parsed.y };
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function writeSavedScroll(routeKey: string, y: number): void {
  try {
    window.sessionStorage.setItem(
      SCROLL_STATE_KEY,
      JSON.stringify({ routeKey, y: Math.max(0, Math.round(y)) }),
    );
  } catch {
    // Ignore storage write errors
  }
}

function markPendingRestore(routeKey: string): void {
  writeSavedScroll(routeKey, window.scrollY);
  try {
    window.sessionStorage.setItem(SCROLL_RESTORE_FLAG_KEY, '1');
  } catch {
    // Ignore storage write errors
  }
}

function isBrowserReloadNavigation(): boolean {
  try {
    const entries = window.performance?.getEntriesByType?.('navigation') as
      PerformanceNavigationTiming[] | undefined;
    return entries?.[0]?.type === 'reload';
  } catch {
    return false;
  }
}

/**
 * Preserves window scroll position across Vite HMR full-reloads and browser refreshes
 * even when async mocking (`enableMocking`) or lazy `<Suspense>` routes mount after load.
 */
export function ScrollManager() {
  const location = useLocation();
  const routeKey = `${location.pathname}${location.search}`;
  const currentRouteRef = useRef(routeKey);
  const initializedRef = useRef(false);
  const pendingRestoreRef = useRef<{ routeKey: string; y: number } | null>(null);

  useEffect(() => {
    currentRouteRef.current = routeKey;
  }, [routeKey]);

  // Persist scrollY with a trailing debounce (never writing to sessionStorage on every scroll frame)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    let debounceTimer: number | null = null;
    const persistCurrent = () => {
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      writeSavedScroll(currentRouteRef.current, window.scrollY);
    };

    const onScroll = () => {
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
      debounceTimer = window.setTimeout(persistCurrent, 250);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        persistCurrent();
      }
    };

    const onUnloadOrReload = () => {
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      markPendingRestore(currentRouteRef.current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scrollend', persistCurrent, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('beforeunload', onUnloadOrReload);
    window.addEventListener('pagehide', onUnloadOrReload);

    if (import.meta.hot) {
      import.meta.hot.on('vite:beforeFullReload', onUnloadOrReload);
    }

    return () => {
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scrollend', persistCurrent);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('beforeunload', onUnloadOrReload);
      window.removeEventListener('pagehide', onUnloadOrReload);
    };
  }, []);

  // Restore saved scrollY on reload/full-refresh (StrictMode-safe across dev double-effects)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    if (!initializedRef.current) {
      initializedRef.current = true;
      let shouldRestore = false;
      try {
        const flag = window.sessionStorage.getItem(SCROLL_RESTORE_FLAG_KEY);
        if (flag === '1') {
          window.sessionStorage.removeItem(SCROLL_RESTORE_FLAG_KEY);
          shouldRestore = true;
        } else if (isBrowserReloadNavigation()) {
          shouldRestore = true;
        }
      } catch {
        return undefined;
      }

      if (shouldRestore) {
        const saved = readSavedScroll();
        if (saved && saved.routeKey === routeKey && saved.y > 0) {
          pendingRestoreRef.current = saved;
        }
      }
    }

    const pending = pendingRestoreRef.current;
    if (!pending || pending.routeKey !== routeKey || pending.y <= 0) {
      return undefined;
    }

    let cancelled = false;
    const targetY = pending.y;

    const tryRestore = (): boolean => {
      if (cancelled) return true;
      const maxScrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (maxScrollable >= targetY) {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
        pendingRestoreRef.current = null;
        return true;
      }
      return false;
    };

    const cancelOnUserScroll = () => {
      cancelled = true;
      pendingRestoreRef.current = null;
      cleanup();
    };

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (tryRestore()) {
              cleanup();
            }
          })
        : null;

    let pollInterval: number | null = null;
    let stopTimeout: number | null = null;

    const cleanup = () => {
      observer?.disconnect();
      if (pollInterval !== null) window.clearInterval(pollInterval);
      if (stopTimeout !== null) window.clearTimeout(stopTimeout);
      window.removeEventListener('wheel', cancelOnUserScroll);
      window.removeEventListener('touchstart', cancelOnUserScroll);
    };

    window.addEventListener('wheel', cancelOnUserScroll, { passive: true });
    window.addEventListener('touchstart', cancelOnUserScroll, { passive: true });
    observer?.observe(document.documentElement);

    if (!tryRestore()) {
      pollInterval = window.setInterval(() => {
        if (tryRestore()) {
          cleanup();
        }
      }, 60);

      stopTimeout = window.setTimeout(() => {
        if (!cancelled && pendingRestoreRef.current) {
          const maxScrollable = Math.max(
            0,
            document.documentElement.scrollHeight - window.innerHeight,
          );
          if (maxScrollable > 0) {
            window.scrollTo({
              top: Math.min(targetY, maxScrollable),
              behavior: 'instant' as ScrollBehavior,
            });
          }
          pendingRestoreRef.current = null;
        }
        cleanup();
      }, 2500);
    } else {
      cleanup();
    }

    return cleanup;
  }, [routeKey]);

  return null;
}
