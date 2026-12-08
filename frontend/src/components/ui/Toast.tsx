import { AlertCircle, CheckCircle2, Clock, Info, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils/cn';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger' | 'rateLimit';

export interface ToastItem {
  id: string;
  tone: ToastTone;
  title: string;
  description?: string;
  countdownSeconds?: number;
}

const TONE_CLASSES: Record<ToastTone, string> = {
  info: 'bg-[var(--bezel)] text-[var(--text-on-bezel)] border-[var(--bezel-border)]',
  success: 'bg-[var(--success-surface)] text-[var(--success-ink)] border-[var(--success-border)]',
  warning: 'bg-[var(--butter-surface)] text-[var(--butter-ink)] border-[var(--butter-border)]',
  danger: 'bg-[var(--danger-surface)] text-[var(--danger-ink)] border-[var(--danger-border)]',
  rateLimit: 'bg-[var(--butter-surface)] text-[var(--butter-ink)] border-[var(--butter-border)]',
};

export function ToastCard({
  toast,
  onDismiss,
}: {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}) {
  const { t } = useTranslation('common');

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'danger'
        ? AlertCircle
        : toast.tone === 'rateLimit' || toast.tone === 'warning'
          ? Clock
          : Info;

  return (
    <div
      role={toast.tone === 'danger' ? 'alert' : 'status'}
      className={cn(
        'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 shadow-bezel animate-pop',
        TONE_CLASSES[toast.tone],
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-xs sm:text-sm font-bold leading-snug">{toast.title}</p>
        {toast.description && (
          <p className="mt-0.5 text-xs opacity-90 leading-relaxed">{toast.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label={t('close')}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full hover:bg-black/10 cursor-pointer"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
