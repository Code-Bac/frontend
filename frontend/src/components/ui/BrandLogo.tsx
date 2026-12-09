import { cn } from '../../lib/utils/cn';

export interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  collapsed?: boolean;
  className?: string;
}

export function BrandLogo({ size = 'md', collapsed = false, className }: BrandLogoProps) {
  const sizeClass =
    size === 'lg'
      ? 'text-xl sm:text-2xl'
      : size === 'sm'
        ? 'text-sm sm:text-base'
        : 'text-base sm:text-lg';

  return (
    <span
      dir="ltr"
      className={cn(
        'relative inline-flex h-6 items-center justify-center font-mono font-bold tracking-tight select-none whitespace-nowrap',
        collapsed && 'w-11',
        sizeClass,
        className,
      )}
    >
      <span className="sr-only">&lt;CodeBac/&gt;</span>
      <span
        aria-hidden="true"
        className={cn(
          'inline-block transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none',
          collapsed
            ? 'pointer-events-none absolute inset-0 flex items-center justify-center scale-95 opacity-0'
            : 'scale-100 opacity-100',
        )}
      >
        &lt;CodeBac/&gt;
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'inline-block transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none',
          collapsed
            ? 'scale-100 opacity-100'
            : 'pointer-events-none absolute inset-0 flex items-center justify-center scale-90 opacity-0',
        )}
      >
        &lt;CB&gt;
      </span>
    </span>
  );
}
