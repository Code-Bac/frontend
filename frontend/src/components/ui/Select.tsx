import { forwardRef, useId, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  variant?: 'form' | 'pill';
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    label,
    hint,
    error,
    options,
    placeholder,
    variant = 'form',
    id: externalId,
    className,
    disabled,
    required,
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

      <div className="relative flex items-center">
        <select
          ref={ref}
          id={id}
          disabled={disabled}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={cn(
            'w-full appearance-none bg-[var(--surface)] border text-sm text-[var(--text)]',
            'min-h-11 ps-4 pe-10 py-2.5 transition-colors cursor-pointer focus:outline-none focus:ring-2',
            variant === 'pill' ? 'rounded-full' : 'rounded-2xl',
            error
              ? 'border-[var(--danger-ink)] bg-[var(--danger-surface)]/30 focus:ring-[var(--danger-ink)]/30'
              : 'border-[var(--border)] focus:border-[var(--brand-teal)] focus:ring-[var(--focus-ring)]/30',
            disabled && 'opacity-50 cursor-not-allowed bg-[var(--surface-subtle)]',
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>

        <ChevronDown
          className="pointer-events-none absolute end-3.5 h-4 w-4 text-[var(--text-muted)]"
          aria-hidden="true"
        />
      </div>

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
  );
});
