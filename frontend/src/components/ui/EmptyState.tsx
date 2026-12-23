import type { ReactNode } from 'react';
import { Code2 } from 'lucide-react';
import { Codo, type CodoMood } from '../codo';
import { Card } from './Card';
import { cn } from '../../lib/utils/cn';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  mascot?: 'codo';
  mascotMood?: CodoMood;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  mascot,
  mascotMood = 'idle',
  action,
  className,
}: EmptyStateProps) {
  return (
    <Card
      variant="default"
      padding="lg"
      className={cn('flex flex-col items-center justify-center text-center gap-3', className)}
    >
      {mascot === 'codo' ? (
        <Codo size="lg" mood={mascotMood} showGlyphs />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)] border border-[var(--border-teal-subtle)]"
        >
          {icon ?? <Code2 className="h-7 w-7" />}
        </div>
      )}
      <h3 className="text-lg font-extrabold text-[var(--text)]">{title}</h3>
      {description && (
        <p className="max-w-md text-sm text-[var(--text-secondary)] leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </Card>
  );
}
