import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils/cn';

export interface PaginationProps {
  page: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (nextPage: number) => void;
  className?: string;
}

export function Pagination({
  page,
  pageSize,
  totalCount,
  onPageChange,
  className,
}: PaginationProps) {
  const { t } = useTranslation('common');
  const safePageSize = pageSize > 0 ? pageSize : 1;
  const totalPages = Math.max(1, Math.ceil(totalCount / safePageSize));
  if (totalPages <= 1) return null;

  const pages: Array<number | 'ellipsis'> = [];
  for (let i = 1; i <= totalPages; i += 1) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== 'ellipsis') {
      pages.push('ellipsis');
    }
  }

  return (
    <nav
      aria-label={t('pagination.navLabel')}
      className={cn('flex flex-wrap items-center justify-between gap-3', className)}
    >
      <span className="text-xs font-semibold text-[var(--text-muted)]">
        {t('pagination.pageOf', { page, total: totalPages })}
      </span>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          aria-label={t('pagination.previous')}
          onClick={() => onPageChange(page - 1)}
          className={cn(
            'inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]',
            'hover:bg-[var(--ice-halo-surface)] transition-colors cursor-pointer',
            'disabled:opacity-40 disabled:cursor-not-allowed',
          )}
        >
          <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </button>

        {pages.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span key={`e-${idx}`} className="px-1.5 text-xs text-[var(--text-muted)]">
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              aria-current={entry === page ? 'page' : undefined}
              onClick={() => onPageChange(entry)}
              className={cn(
                'inline-flex h-9 min-w-9 px-2.5 items-center justify-center rounded-full text-xs font-bold transition-all cursor-pointer',
                entry === page
                  ? 'bg-[var(--primary)] text-[var(--primary-fg)] shadow-sm'
                  : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--brand-teal)] hover:text-[var(--text)]',
              )}
            >
              {entry}
            </button>
          ),
        )}

        <button
          type="button"
          disabled={page >= totalPages}
          aria-label={t('pagination.next')}
          onClick={() => onPageChange(page + 1)}
          className={cn(
            'inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]',
            'hover:bg-[var(--ice-halo-surface)] transition-colors cursor-pointer',
            'disabled:opacity-40 disabled:cursor-not-allowed',
          )}
        >
          <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
