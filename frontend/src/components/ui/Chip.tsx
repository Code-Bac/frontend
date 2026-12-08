import type { HTMLAttributes, ReactNode } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils/cn';

export type ChipVariant =
  'neutral' | 'ice' | 'butter' | 'lavender' | 'success' | 'warning' | 'danger' | 'bezel' | 'teal';

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: ChipVariant;
  size?: 'sm' | 'md';
  tilted?: boolean;
  mono?: boolean;
  icon?: ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
}

const VARIANT_CLASSES: Record<ChipVariant, string> = {
  neutral: 'bg-[var(--surface-subtle)] text-[var(--text)] border border-[var(--border)]',
  ice: 'bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)] border border-[var(--border-teal-subtle)]',
  butter:
    'bg-[var(--butter-surface)] text-[var(--butter-ink)] border border-[var(--butter-border)]',
  lavender:
    'bg-[var(--lavender-surface)] text-[var(--text)] border border-[var(--lavender-border)]',
  success:
    'bg-[var(--success-surface)] text-[var(--success-ink)] border border-[var(--success-border)]',
  warning:
    'bg-[var(--warning-surface)] text-[var(--warning-ink)] border border-[var(--warning-border)]',
  danger:
    'bg-[var(--danger-surface)] text-[var(--danger-ink)] border border-[var(--danger-border)]',
  bezel: 'bg-[var(--bezel)] text-[var(--text-on-bezel)] border border-[var(--bezel-border)]',
  teal: 'bg-[var(--surface-teal)] text-[var(--text-on-bezel)] border border-[var(--border-teal-subtle)]',
};

export function Chip({
  variant = 'neutral',
  size = 'sm',
  tilted = false,
  mono = false,
  icon,
  onRemove,
  removeLabel,
  className,
  children,
  ...props
}: ChipProps) {
  const { t } = useTranslation('common');
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-bold transition-transform',
        size === 'sm' ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs',
        mono && 'font-mono',
        tilted && '-rotate-2 shadow-sm',
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          aria-label={removeLabel ?? t('close')}
          onClick={onRemove}
          className="ms-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full hover:bg-black/15 cursor-pointer"
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      )}
    </span>
  );
}
