import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

export type ButtonVariant =
  'primary' | 'secondary' | 'bezel' | 'pastel' | 'ghost' | 'danger' | 'outline';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  shimmer?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] shadow-md border border-transparent',
  secondary:
    'bg-[var(--surface)] text-[var(--brand-teal)] border-2 border-[var(--brand-teal)] hover:bg-[var(--ice-halo-surface)]',
  bezel:
    'bg-[var(--child-of-light)] text-[var(--vantablack)] hover:bg-[var(--ice-halo)] border border-transparent shadow-sm',
  pastel:
    'bg-[var(--ice-halo)] text-[var(--vantablack)] hover:bg-[var(--butter-pill)] border border-transparent',
  outline:
    'bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] hover:border-[var(--brand-teal)] hover:bg-[var(--surface-subtle)]',
  ghost:
    'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] border border-transparent',
  danger:
    'bg-[var(--danger-surface)] text-[var(--danger-ink)] border border-[var(--danger-border)] hover:brightness-95',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3.5 py-1.5 text-xs gap-1.5',
  md: 'min-h-11 px-5 py-2.5 text-sm gap-2',
  lg: 'min-h-12 px-7 py-3.5 text-sm sm:text-base gap-2',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    shimmer = false,
    disabled,
    leftIcon,
    rightIcon,
    fullWidth = false,
    className,
    type = 'button',
    children,
    ...props
  },
  ref,
) {
  const isDisabled = Boolean(disabled || loading);

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-bold transition-all duration-200 select-none',
        'cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        shimmer && !isDisabled && 'btn-shimmer',
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      <span className="inline-flex items-center justify-center gap-1.5">{children}</span>
      {!loading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
});
