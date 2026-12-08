import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils/cn';

export type CardVariant = 'default' | 'subtle' | 'lavender' | 'teal' | 'bezel' | 'tilted';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default:
    'bg-[var(--surface)] border border-[var(--border-subtle)] shadow-bento text-[var(--text)]',
  subtle:
    'bg-[var(--surface-card-glass)] border border-[var(--border-subtle)] shadow-sm text-[var(--text)]',
  lavender:
    'bg-[var(--lavender-surface)] border border-[var(--lavender-border)] shadow-bento text-[var(--text)]',
  teal: 'bg-[var(--surface-teal)] border border-[var(--border-teal-subtle)] shadow-md text-[var(--text-on-bezel)]',
  bezel:
    'bg-[var(--bezel)] border border-[var(--bezel-border)] shadow-bezel text-[var(--text-on-bezel)]',
  tilted:
    'bg-[var(--surface)] border border-[var(--border-active)] shadow-lifted -rotate-2 sm:-rotate-3 -translate-y-1 text-[var(--text)]',
};

const PADDING_CLASSES = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({
  variant = 'default',
  interactive = false,
  padding = 'md',
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-[24px] sm:rounded-[26px] transition-all duration-300',
        VARIANT_CLASSES[variant],
        PADDING_CLASSES[padding],
        interactive && 'hover:-translate-y-1 hover:shadow-lifted',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
