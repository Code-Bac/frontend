import { useCallback, useEffect, useRef } from 'react';
import { useBlocker } from 'react-router-dom';

/**
 * Blocks in-app route navigation and browser unload while `when` is true.
 * Call `allowNextNavigation()` immediately before navigating away on a successful submit.
 */
export function useUnsavedChangesGuard(when: boolean) {
  const bypassRef = useRef(false);

  useEffect(() => {
    if (!when) return undefined;
    const handler = (e: BeforeUnloadEvent) => {
      if (bypassRef.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [when]);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when && !bypassRef.current && currentLocation.pathname !== nextLocation.pathname,
  );

  const allowNextNavigation = useCallback(() => {
    bypassRef.current = true;
  }, []);

  return {
    isBlocked: blocker.state === 'blocked',
    confirmLeave: () => {
      if (blocker.state === 'blocked') {
        blocker.proceed();
      }
    },
    cancelLeave: () => {
      if (blocker.state === 'blocked') {
        blocker.reset();
      }
    },
    allowNextNavigation,
  };
}
