import { cn } from '../../lib/utils/cn';

export type ProgressTone = 'ice' | 'butter' | 'lavender' | 'teal' | 'success';

const TONE_FILL: Record<ProgressTone, string> = {
  ice: 'bg-[var(--progress-ice)]',
  butter: 'bg-[var(--progress-butter)]',
  lavender: 'bg-[var(--progress-lavender)]',
  teal: 'bg-[var(--brand-teal)]',
  success: 'bg-[var(--success-ink)]',
};

export interface ProgressBarProps {
  value: number;
  max?: number;
  tone?: ProgressTone;
  size?: 'sm' | 'md';
  label?: string;
  showValue?: boolean;
  segments?: number;
  variant?: 'linear' | 'segmented' | 'ring';
  ringSize?: number;
  onBezel?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  tone = 'ice',
  size = 'md',
  label,
  showValue = false,
  segments = 5,
  variant = 'linear',
  ringSize = 80,
  onBezel = false,
  className,
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.max(0, Math.min(100, Math.round((value / safeMax) * 100)));

  if (variant === 'ring') {
    const stroke = 8;
    const radius = 32;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (pct / 100) * circumference;
    return (
      <div
        className={cn('relative inline-flex items-center justify-center shrink-0', className)}
        style={{ width: ringSize, height: ringSize }}
        role="progressbar"
        aria-label={label}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <svg className="h-full w-full -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth={stroke}
          />
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke="var(--brand-teal)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-700 ease-out"
          />
        </svg>
        <span
          className={cn(
            'absolute inset-0 flex items-center justify-center text-sm font-extrabold',
            onBezel ? 'text-[var(--text-on-bezel)]' : 'text-[var(--text)]',
          )}
        >
          {pct}%
        </span>
      </div>
    );
  }

  const renderHeader = () => {
    if (!label && !showValue) return null;
    return (
      <div
        className={cn(
          'flex items-center justify-between text-xs font-bold',
          onBezel ? 'text-[var(--text-on-bezel)]' : 'text-[var(--text)]',
        )}
      >
        {label && <span>{label}</span>}
        {showValue && (
          <span
            className={cn(
              'font-mono',
              onBezel ? 'text-[var(--text-muted-on-bezel)]' : 'text-[var(--text-muted)]',
            )}
          >
            {pct}%
          </span>
        )}
      </div>
    );
  };

  if (variant === 'segmented') {
    const filledSegments = Math.round((pct / 100) * segments);
    return (
      <div className={cn('flex flex-col gap-1.5', className)}>
        {renderHeader()}
        <div
          role="progressbar"
          aria-label={label}
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: segments }).map((_, idx) => (
            <div
              key={idx}
              className={cn(
                'rounded-full transition-colors duration-300',
                size === 'sm' ? 'h-1.5' : 'h-2.5',
                idx < filledSegments
                  ? TONE_FILL[tone]
                  : onBezel
                    ? 'bg-white/15 border border-white/10'
                    : 'bg-[var(--surface-subtle)] border border-[var(--border-subtle)]',
              )}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {renderHeader()}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn(
          'w-full overflow-hidden rounded-full border',
          onBezel
            ? 'bg-white/15 border-white/10'
            : 'bg-[var(--surface-subtle)] border-[var(--border-subtle)]/50',
          size === 'sm' ? 'h-2' : 'h-2.5',
        )}
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-500 ease-out',
            TONE_FILL[tone],
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
