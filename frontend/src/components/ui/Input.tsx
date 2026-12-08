import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils/cn';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
  variant?: 'form' | 'pill' | 'bezel';
  inputSize?: 'sm' | 'md';
  startIcon?: ReactNode;
  endSlot?: ReactNode;
  showPasswordToggle?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    error,
    variant = 'form',
    inputSize = 'md',
    startIcon,
    endSlot,
    showPasswordToggle = false,
    type = 'text',
    id: externalId,
    className,
    disabled,
    required,
    ...props
  },
  ref,
) {
  const { t } = useTranslation('auth');
  const autoId = useId();
  const inputId = externalId || autoId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const [revealed, setRevealed] = useState(false);

  const effectiveType = showPasswordToggle ? (revealed ? 'text' : 'password') : type;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  const isBezel = variant === 'bezel';
  const radiusClass = variant === 'pill' || variant === 'bezel' ? 'rounded-full' : 'rounded-2xl';
  const sizeClass =
    inputSize === 'sm' ? 'min-h-9 py-1.5 text-xs sm:text-sm' : 'min-h-11 py-2.5 text-sm';

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className={cn(
            'text-xs font-bold',
            isBezel ? 'text-[var(--text-on-bezel)]' : 'text-[var(--text)]',
          )}
        >
          {label}
          {required && (
            <span className="ms-1 text-[var(--danger-ink)]" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className="relative flex items-center">
        {startIcon && (
          <span
            className={cn(
              'pointer-events-none absolute inset-y-0 start-3.5 flex items-center',
              isBezel ? 'text-[var(--text-muted-on-bezel)]' : 'text-[var(--text-muted)]',
            )}
            aria-hidden="true"
          >
            {startIcon}
          </span>
        )}

        <input
          ref={ref}
          id={inputId}
          type={effectiveType}
          disabled={disabled}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={cn(
            'w-full transition-colors focus:outline-none focus:ring-2',
            radiusClass,
            sizeClass,
            startIcon ? 'ps-10' : 'ps-4',
            showPasswordToggle || endSlot ? 'pe-11' : 'pe-4',
            isBezel
              ? 'bg-[var(--bezel-input-bg)] border border-[var(--bezel-input-border)] text-[var(--text-on-bezel)] placeholder:text-[var(--text-muted-on-bezel)] focus:ring-[var(--ice-halo)]'
              : 'bg-[var(--surface)] border text-[var(--text)] placeholder:text-[var(--text-muted)] focus:ring-[var(--focus-ring)]/30',
            !isBezel &&
              (error
                ? 'border-[var(--danger-ink)] bg-[var(--danger-surface)]/30 focus:ring-[var(--danger-ink)]/30'
                : 'border-[var(--border)] focus:border-[var(--brand-teal)]'),
            disabled && 'opacity-50 cursor-not-allowed bg-[var(--surface-subtle)]',
          )}
          {...props}
        />

        {showPasswordToggle && (
          <button
            type="button"
            disabled={disabled}
            aria-pressed={revealed}
            aria-label={revealed ? t('hidePassword') : t('showPassword')}
            onClick={() => setRevealed((prev) => !prev)}
            className={cn(
              'absolute end-2.5 flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer',
              'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
            )}
          >
            {revealed ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}

        {!showPasswordToggle && endSlot && (
          <div className="absolute end-3 flex items-center">{endSlot}</div>
        )}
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
