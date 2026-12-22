import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  description?: string;
  error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, error, id: externalId, className, disabled, checked, ...props },
  ref,
) {
  const autoId = useId();
  const id = externalId || autoId;
  const errorId = `${id}-error`;

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label
        htmlFor={id}
        className={cn(
          'group inline-flex items-start gap-3 select-none',
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        )}
      >
        <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={id}
            type="checkbox"
            disabled={disabled}
            checked={checked}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? errorId : undefined}
            className="peer sr-only"
            {...props}
          />
          <span
            aria-hidden="true"
            className={cn(
              'flex h-5 w-5 items-center justify-center rounded-lg border-2 transition-colors',
              'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus-ring)]',
              error
                ? 'border-[var(--danger-ink)]'
                : 'border-[var(--border)] group-hover:border-[var(--brand-teal)]',
              'peer-checked:border-[var(--primary)] peer-checked:bg-[var(--primary)] peer-checked:text-[var(--primary-fg)] peer-checked:[&>svg]:opacity-100',
            )}
          >
            <Check className="h-3.5 w-3.5 stroke-[3] opacity-0 transition-opacity" />
          </span>
        </span>

        <span className="flex flex-col">
          <span className="text-sm font-semibold text-[var(--text)] leading-snug">{label}</span>
          {description && (
            <span className="text-xs text-[var(--text-muted)] leading-relaxed">{description}</span>
          )}
        </span>
      </label>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="ps-8 text-xs font-semibold text-[var(--danger-ink)]"
        >
          {error}
        </p>
      )}
    </div>
  );
});
