import { forwardRef, useId, useState, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/utils/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  showCount?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    label,
    hint,
    error,
    showCount = false,
    maxLength,
    value,
    defaultValue,
    onChange,
    id: externalId,
    className,
    disabled,
    required,
    rows = 4,
    ...props
  },
  ref,
) {
  const autoId = useId();
  const id = externalId || autoId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  const [uncontrolledLength, setUncontrolledLength] = useState<number>(() =>
    typeof defaultValue === 'string' ? defaultValue.length : 0,
  );

  const currentLength = typeof value === 'string' ? value.length : uncontrolledLength;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="text-xs font-bold text-[var(--text)]">
          {label}
          {required && (
            <span className="ms-1 text-[var(--danger-ink)]" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <textarea
        ref={ref}
        id={id}
        rows={rows}
        value={value}
        defaultValue={defaultValue}
        maxLength={maxLength}
        disabled={disabled}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        onChange={(e) => {
          if (value === undefined) {
            setUncontrolledLength(e.target.value.length);
          }
          onChange?.(e);
        }}
        className={cn(
          'w-full rounded-2xl border bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)]',
          'placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus:ring-2',
          error
            ? 'border-[var(--danger-ink)] bg-[var(--danger-surface)]/30 focus:ring-[var(--danger-ink)]/30'
            : 'border-[var(--border)] focus:border-[var(--brand-teal)] focus:ring-[var(--focus-ring)]/30',
          disabled && 'opacity-50 cursor-not-allowed bg-[var(--surface-subtle)]',
        )}
        {...props}
      />

      <div className="flex items-center justify-between gap-2">
        <div>
          {hint && !error && (
            <p id={hintId} className="text-xs text-[var(--text-muted)]">
              {hint}
            </p>
          )}
          {error && (
            <p id={errorId} role="alert" className="text-xs font-semibold text-[var(--danger-ink)]">
              {error}
            </p>
          )}
        </div>
        {showCount && (
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            {currentLength}
            {maxLength ? `/${maxLength}` : ''}
          </span>
        )}
      </div>
    </div>
  );
});
