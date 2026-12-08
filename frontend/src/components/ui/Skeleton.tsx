import { cn } from '../../lib/utils/cn';

export interface SkeletonProps {
  variant?: 'text' | 'pill' | 'circle' | 'card';
  className?: string;
}

export function Skeleton({ variant = 'text', className }: SkeletonProps) {
  const base = 'animate-pulse bg-[var(--surface-subtle)] border border-[var(--border-subtle)]/40';
  const shape =
    variant === 'circle'
      ? 'rounded-full h-10 w-10'
      : variant === 'pill'
        ? 'rounded-full h-7 w-24'
        : variant === 'card'
          ? 'rounded-[24px] h-36 w-full'
          : 'rounded-xl h-4 w-full';

  return <div aria-hidden="true" className={cn(base, shape, className)} />;
}

export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="space-y-3 p-4" aria-hidden="true">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="flex items-center gap-4">
          {Array.from({ length: columns }).map((__, cIdx) => (
            <Skeleton key={cIdx} className={cIdx === 0 ? 'w-1/3' : 'flex-1'} />
          ))}
        </div>
      ))}
    </div>
  );
}
