import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../../lib/utils/cn';

export interface TabItem<T extends string = string> {
  value: T;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

export interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  variant?: 'segmented' | 'pills' | 'underline';
  className?: string;
}

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  ariaLabel,
  variant = 'pills',
  className,
}: TabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const enabled = items.map((item, i) => ({ item, i })).filter(({ item }) => !item.disabled);
    if (enabled.length === 0) return;

    const isRtl =
      typeof document !== 'undefined' && document.documentElement.getAttribute('dir') === 'rtl';
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    let targetIndex: number | null = null;
    const currentPos = enabled.findIndex(({ i }) => i === idx);

    if (e.key === nextKey) {
      targetIndex = enabled[(currentPos + 1) % enabled.length]?.i ?? null;
    } else if (e.key === prevKey) {
      targetIndex = enabled[(currentPos - 1 + enabled.length) % enabled.length]?.i ?? null;
    } else if (e.key === 'Home') {
      targetIndex = enabled[0]?.i ?? null;
    } else if (e.key === 'End') {
      targetIndex = enabled[enabled.length - 1]?.i ?? null;
    }

    if (targetIndex !== null) {
      e.preventDefault();
      const targetItem = items[targetIndex];
      if (targetItem) {
        onChange(targetItem.value);
        const btns = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
        btns?.[targetIndex]?.focus();
      }
    }
  };

  if (variant === 'segmented') {
    return (
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          'inline-flex max-w-full overflow-x-auto rounded-full bg-[var(--surface-subtle)] p-1 border border-[var(--border-subtle)]',
          className,
        )}
      >
        {items.map((item, idx) => {
          const selected = item.value === value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={selected}
              disabled={item.disabled}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(item.value)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                selected
                  ? 'bg-[var(--primary)] text-[var(--primary-fg)] shadow-sm border border-transparent'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text)] border border-transparent',
              )}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="font-mono text-[10px] opacity-80">{item.badge}</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'underline') {
    return (
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          'flex max-w-full overflow-x-auto gap-1 border-b border-[var(--border-subtle)]',
          className,
        )}
      >
        {items.map((item, idx) => {
          const selected = item.value === value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={selected}
              disabled={item.disabled}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(item.value)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                'relative inline-flex shrink-0 items-center gap-2 px-4 py-2.5 text-sm font-bold transition-colors cursor-pointer',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                selected
                  ? 'text-[var(--text)] after:absolute after:inset-x-2 after:bottom-0 after:border-b-[3px] after:border-[var(--brand-teal)] after:rounded-full'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]',
              )}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 font-mono text-[10px]">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className={cn('flex max-w-full overflow-x-auto gap-2 pb-1', className)}
    >
      {items.map((item, idx) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={selected}
            disabled={item.disabled}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-all active:scale-95 cursor-pointer',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              selected
                ? 'bg-[var(--primary)] text-[var(--primary-fg)] border-2 border-[var(--primary)]'
                : 'bg-[var(--surface)] text-[var(--brand-teal)] border border-[var(--border)] hover:border-[var(--brand-teal)]',
            )}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span className="font-mono text-[11px] opacity-80">{item.badge}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
