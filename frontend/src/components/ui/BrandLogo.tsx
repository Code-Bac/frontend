import { cn } from '../../lib/utils/cn';

export interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandLogo({ size = 'md', className }: BrandLogoProps) {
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
        'inline-block font-mono font-bold tracking-tight select-none',
        sizeClass,
        className,
      )}
    >
      &lt;CodeBac/&gt;
    </span>
  );
}
