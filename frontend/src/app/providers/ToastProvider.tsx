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
import { useTranslation } from 'react-i18next';
import { ToastCard, type ToastItem, type ToastTone } from '../../components/ui/Toast';
import { onRateLimit } from '../../lib/api/client';

interface ShowToastInput {
  tone?: ToastTone;
  title: string;
  description?: string;
  durationMs?: number;
  countdownSeconds?: number;
}

interface ToastContextValue {
  pushToast: (toast: ShowToastInput) => string;
  dismissToast: (id: string) => void;
  pushRateLimitToast: (seconds: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    ({
      tone = 'info',
      title,
      description,
      durationMs = 4500,
      countdownSeconds,
    }: ShowToastInput) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, tone, title, description, countdownSeconds }]);

      if (!countdownSeconds && durationMs > 0) {
        const timerId = window.setTimeout(() => {
          timersRef.current.delete(timerId);
          setToasts((prev) => prev.filter((item) => item.id !== id));
        }, durationMs);
        timersRef.current.add(timerId);
      }

      return id;
    },
    [],
  );

  const pushRateLimitToast = useCallback(
    (seconds: number) => {
      const safeSeconds = Math.max(1, seconds);
      setToasts((prev) => {
        const filtered = prev.filter((item) => item.tone !== 'rateLimit');
        return [
          ...filtered.slice(-3),
          {
            id: `ratelimit-${Date.now()}`,
            tone: 'rateLimit',
            title: t('rateLimitToast', { count: safeSeconds }),
            countdownSeconds: safeSeconds,
          },
        ];
      });
    },
    [t],
  );

  useEffect(() => {
    return onRateLimit((seconds) => {
      pushRateLimitToast(seconds);
    });
  }, [pushRateLimitToast]);

  const hasCountdown = toasts.some(
    (item) => typeof item.countdownSeconds === 'number' && item.countdownSeconds > 0,
  );

  useEffect(() => {
    if (!hasCountdown) return undefined;

    const timer = window.setInterval(() => {
      setToasts((prev) =>
        prev
          .map((item) => {
            if (typeof item.countdownSeconds !== 'number') return item;
            const next = item.countdownSeconds - 1;
            if (next <= 0) return null;
            return {
              ...item,
              countdownSeconds: next,
              title: t('rateLimitToast', { count: next }),
            };
          })
          .filter((item): item is ToastItem => item !== null),
      );
    }, 1000);

    return () => window.clearInterval(timer);
  }, [hasCountdown, t]);

  const value = useMemo(
    () => ({ pushToast, dismissToast, pushRateLimitToast }),
    [pushToast, dismissToast, pushRateLimitToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 lg:bottom-4 end-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
      >
        {toasts.map((item) => (
          <ToastCard key={item.id} toast={item} onDismiss={dismissToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
