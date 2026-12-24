import { Fragment } from 'react';
import { cn } from '../../lib/utils/cn';

export interface InlineCodeTextProps {
  text: string;
  variant?: 'pill' | 'inline';
  tokenClassName?: string;
}

/**
 * Renders localized text while isolating backtick-wrapped code/LTR tokens
 * (`for`, `range(1, 6)`, `Python 3`, `SQL`, etc.) inside explicit `dir="ltr"`
 * `unicode-bidi: isolate` monospace spans for strict Arabic/English Bidi safety.
 */
export function InlineCodeText({
  text,
  variant = 'pill',
  tokenClassName,
}: InlineCodeTextProps) {
  const parts = text.split(/(`[^`]+`)/g);
  const variantClasses =
    variant === 'inline'
      ? 'px-0.5 font-semibold'
      : cn(
          'mx-0.5 rounded-md px-1.5 py-0.5 text-[0.88em] font-semibold',
          tokenClassName ??
            'bg-[var(--surface-subtle)] text-[var(--brand-teal)] border border-[var(--border-subtle)]',
        );

  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          const token = part.slice(1, -1);
          return (
            <span
              key={idx}
              dir="ltr"
              className={cn(
                'inline-block [unicode-bidi:isolate] font-mono',
                variantClasses,
                variant === 'inline' && tokenClassName,
              )}
            >
              {token}
            </span>
          );
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </>
  );
}
