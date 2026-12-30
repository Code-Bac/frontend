import { useEffect, type RefObject } from 'react';

/**
 * Sets `data-offscreen="true"` on the target element whenever it leaves the viewport
 * (with a generous margin), allowing CSS to pause decorative infinite animations off-screen.
 * Defaults to visible when IntersectionObserver does not emit (e.g. jsdom tests).
 */
export function useOffscreenPause(
  ref: RefObject<HTMLElement | null>,
  rootMargin = '120px 0px',
): void {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined' || typeof window.IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          delete el.dataset.offscreen;
        } else {
          el.dataset.offscreen = 'true';
        }
      },
      { rootMargin },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      delete el.dataset.offscreen;
    };
  }, [ref, rootMargin]);
}

