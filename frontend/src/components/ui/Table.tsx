import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils/cn';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { TableSkeleton } from './Skeleton';

export interface TableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: 'start' | 'end' | 'center';
  isPrimaryMobile?: boolean;
  className?: string;
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  caption: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  rowClassName?: (row: T) => string | undefined;
  className?: string;
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  caption,
  loading = false,
  error = null,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyAction,
  rowClassName,
  className,
}: TableProps<T>) {
  const { t } = useTranslation('common');
  const captionId = useId();

  if (loading) {
    return (
      <div
        role="status"
        className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface)] shadow-bento overflow-hidden"
      >
        <span className="sr-only">{t('loading')}</span>
        <TableSkeleton rows={5} columns={Math.min(columns.length, 5)} />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} className={className} />;
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle ?? t('noResults')}
        description={emptyDescription ?? t('noResultsHint')}
        action={emptyAction}
        className={className}
      />
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      {/* Desktop semantic table */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby={captionId}
        className="hidden md:block overflow-x-auto rounded-[26px] border border-[var(--border-subtle)] bg-[var(--surface)] shadow-bento"
      >
        <table className="w-full border-separate border-spacing-0 text-start">
          <caption id={captionId} className="sr-only">
            {caption}
          </caption>
          <thead>
            <tr className="bg-[var(--surface-subtle)]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    'border-b border-[var(--border-subtle)] px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] whitespace-nowrap',
                    col.align === 'end'
                      ? 'text-end'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-start',
                    col.className,
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr
                key={keyExtractor(row)}
                className={cn(
                  'transition-colors hover:bg-[var(--surface-subtle)]/60',
                  rowClassName?.(row),
                )}
              >
                {columns.map((col, cIdx) => {
                  const CellTag = cIdx === 0 ? 'th' : 'td';
                  return (
                    <CellTag
                      key={col.key}
                      scope={cIdx === 0 ? 'row' : undefined}
                      className={cn(
                        'border-b border-[var(--border-subtle)]/70 px-5 py-3.5 text-sm font-medium text-[var(--text)] align-middle last-of-type:pe-5',
                        cIdx === 0 && 'font-bold text-start',
                        col.align === 'end'
                          ? 'text-end'
                          : col.align === 'center'
                            ? 'text-center'
                            : 'text-start',
                        col.className,
                      )}
                    >
                      {col.render(row)}
                    </CellTag>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card stack */}
      <div className="grid gap-3 md:hidden" aria-label={caption}>
        {data.map((row) => {
          const primaryCol = columns.find((c) => c.isPrimaryMobile) ?? columns[0];
          const detailCols = columns.filter((c) => c.key !== primaryCol?.key);
          return (
            <div
              key={keyExtractor(row)}
              className={cn(
                'rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface)] p-4 shadow-bento space-y-2.5',
                rowClassName?.(row),
              )}
            >
              {primaryCol && (
                <div className="font-extrabold text-sm text-[var(--text)] pb-2 border-b border-[var(--border-subtle)]">
                  {primaryCol.render(row)}
                </div>
              )}
              <dl className="grid grid-cols-1 gap-2">
                {detailCols.map((col) => (
                  <div key={col.key} className="flex items-center justify-between gap-3 text-xs">
                    <dt className="font-mono font-semibold text-[var(--text-muted)] shrink-0">
                      {col.header}
                    </dt>
                    <dd className="text-[var(--text)] font-medium text-end">{col.render(row)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
      </div>
    </div>
  );
}
