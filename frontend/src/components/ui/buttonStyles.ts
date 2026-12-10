import { cn } from '../../lib/utils/cn';

export type ButtonVariant =
  'primary' | 'secondary' | 'bezel' | 'pastel' | 'ghost' | 'danger' | 'outline';

export type ButtonSize = 'sm' | 'md' | 'lg';

export const BUTTON_VARIANT_CLASSES: Record<ButtonVariant, string> = {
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

export const BUTTON_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3.5 py-1.5 text-xs gap-1.5',
  md: 'min-h-11 px-5 py-2.5 text-sm gap-2',
  lg: 'min-h-12 px-7 py-3.5 text-sm sm:text-base gap-2',
};

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  return cn(
    'inline-flex items-center justify-center rounded-full font-bold transition-all duration-200 select-none',
    'cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
    BUTTON_VARIANT_CLASSES[variant],
    BUTTON_SIZE_CLASSES[size],
    fullWidth && 'w-full',
    className,
  );
}
