import { useId } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
  id?: string;
  tone?: 'default' | 'bezel';
  className?: string;
}

export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  loading = false,
  error,
  id: externalId,
  tone = 'default',
  className,
}: SwitchProps) {
  const autoId = useId();
  const id = externalId || autoId;
  const descId = `${id}-desc`;
  const errorId = `${id}-error`;
  const isDisabled = disabled || loading;

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-center justify-between gap-4">
        {(label || description) && (
          <div className="flex flex-col">
            {label && (
              <label
                htmlFor={id}
                className={cn(
                  'text-sm font-bold text-[var(--text)]',
                  isDisabled ? 'opacity-60' : 'cursor-pointer',
                )}
              >
                {label}
              </label>
            )}
            {description && (
              <span id={descId} className="text-xs text-[var(--text-muted)]">
                {description}
              </span>
            )}
          </div>
        )}

        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          aria-describedby={
            [description ? descId : null, error ? errorId : null].filter(Boolean).join(' ') ||
            undefined
          }
          disabled={isDisabled}
          onClick={() => onCheckedChange(!checked)}
          className={cn(
            'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border p-0.5 transition-colors duration-200',
            'cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
            tone === 'bezel'
              ? checked
                ? 'bg-[var(--ice-halo)] border-[var(--ice-halo)]'
                : 'bg-white/15 border-white/25'
              : checked
                ? 'bg-[var(--primary)] border-[var(--primary)]'
                : 'bg-[var(--surface-subtle)] border-[var(--border)]',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'flex h-5.5 w-5.5 items-center justify-center rounded-full shadow-sm transition-transform duration-200',
              tone === 'bezel'
                ? checked
                  ? 'translate-x-5 rtl:-translate-x-5 bg-[var(--vantablack)] text-[var(--ice-halo)]'
                  : 'translate-x-0 bg-[var(--child-of-light)] text-[var(--vantablack)]'
                : checked
                  ? 'translate-x-5 rtl:-translate-x-5 bg-[var(--primary-fg)] text-[var(--primary)]'
                  : 'translate-x-0 bg-[var(--surface)] text-[var(--text-muted)]',
            )}
          >
            {loading && <Loader2 className="h-3 w-3 animate-spin" />}
          </span>
        </button>
      </div>

      {error && (
        <p id={errorId} role="alert" className="text-xs font-semibold text-[var(--danger-ink)]">
          {error}
        </p>
      )}
    </div>
  );
}
