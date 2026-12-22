import { Eye, History, RotateCcw, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Button,
  Card,
  Chip,
  Input,
  Pagination,
  Select,
  Table,
  type TableColumn,
} from '../../../components/ui';
import { buttonClasses } from '../../../components/ui/buttonStyles';
import { useDebouncedUrlSearch } from '../../../hooks/useDebouncedUrlSearch';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { formatDateTime, pickLocalized } from '../../../lib/utils/format';
import { RevisionStatusChip } from '../../admin/components/AdminStatusChip';
import { ADMIN_CONTENT_TYPES } from '../../admin/types';
import { useReviewerQueueQuery } from '../hooks/useReviewerQueries';
import type { ReviewerRevisionQueueItem } from '../types';

const HISTORY_STATUSES = ['Reviewed', 'Published', 'ChangesRequested'] as const;

export function ReviewerHistoryPage() {
  const { t, i18n } = useTranslation('reviewer');
  const { t: tAdmin } = useTranslation('admin');
  const {
    searchParams,
    setSearchParams,
    value: search,
    debouncedValue: debouncedSearch,
    onChange: handleSearchChange,
    resetLocal: resetSearchLocal,
  } = useDebouncedUrlSearch(250);

  const rawStatus = searchParams.get('status') || 'Reviewed';
  const statusFilter = (HISTORY_STATUSES as readonly string[]).includes(rawStatus)
    ? rawStatus
    : 'Reviewed';
  const typeFilter = searchParams.get('type') || 'All';
  const page = Math.max(1, Number(searchParams.get('page') || 1));

  const queueQuery = useReviewerQueueQuery({
    status: statusFilter,
    type: typeFilter === 'All' ? undefined : typeFilter,
    search: debouncedSearch || undefined,
    page,
    pageSize: 10,
  });

  const updateParam = (key: 'status' | 'type' | 'page', val: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (key !== 'page') next.delete('page');
    if (val === null || val === '') next.delete(key);
    else next.set(key, val);
    setSearchParams(next, { replace: true });
  };

  const hasFilters = Boolean(search.trim()) || statusFilter !== 'Reviewed' || typeFilter !== 'All';

  const handleClearFilters = () => {
    resetSearchLocal();
    setSearchParams({}, { replace: true });
  };

  const columns: TableColumn<ReviewerRevisionQueueItem>[] = [
    {
      key: 'title',
      header: t('queue.columns.title'),
      isPrimaryMobile: true,
      render: (row) => (
        <div className="space-y-0.5 min-w-0">
          <div className="font-bold text-[var(--text)] truncate max-w-sm">
            {pickLocalized(row.title, row.titleAr, i18n.language)}
          </div>
          <div className="text-xs text-[var(--text-muted)] truncate">
            {tAdmin(`contentTypes.${row.contentType}`)} ·{' '}
            {pickLocalized(row.parentTitle, row.parentTitleAr, i18n.language)}
          </div>
        </div>
      ),
    },
    {
      key: 'revision',
      header: t('queue.columns.revision'),
      render: (row) => (
        <Chip variant="ice" size="sm">
          <span className="font-mono" dir="ltr">
            #{row.revisionNumber}
          </span>
        </Chip>
      ),
    },
    {
      key: 'status',
      header: t('queue.columns.status'),
      render: (row) => <RevisionStatusChip status={row.status} />,
    },
    {
      key: 'feedback',
      header: t('history.feedbackCol'),
      render: (row) => {
        const fb = row.reviewerFeedback
          ? pickLocalized(row.reviewerFeedback, row.reviewerFeedbackAr ?? undefined, i18n.language)
          : '';
        return (
          <span className="text-xs text-[var(--text-secondary)] line-clamp-2 max-w-xs block">
            {fb || t('history.noFeedback')}
          </span>
        );
      },
    },
    {
      key: 'reviewedAt',
      header: t('history.reviewedAtCol'),
      render: (row) => (
        <span className="text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap">
          {formatDateTime(row.reviewedAt ?? row.createdAt, i18n.language)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: t('queue.columns.actions'),
      align: 'end',
      render: (row) => (
        <Link
          to={`/reviewer/revisions/${row.revisionId}`}
          className={buttonClasses({ variant: 'outline', size: 'sm' })}
        >
          <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t('queue.inspectAction')}</span>
        </Link>
      ),
    },
  ];

  const tabLabel = (key: (typeof HISTORY_STATUSES)[number]) => {
    if (key === 'Reviewed') return t('history.filterAll');
    if (key === 'Published') return t('history.filterPublished');
    return t('history.filterChanges');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <History className="h-6 w-6 text-[var(--brand-teal)]" aria-hidden="true" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
            {t('history.title')}
          </h1>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">{t('history.subtitle')}</p>
      </div>

      <Card padding="md" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {HISTORY_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                aria-pressed={statusFilter === st}
                onClick={() => updateParam('status', st === 'Reviewed' ? null : st)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer',
                  statusFilter === st
                    ? 'bg-[var(--bezel)] text-[var(--text-on-bezel)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
                )}
              >
                {tabLabel(st)}
              </button>
            ))}
          </div>
          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={handleClearFilters}
            >
              {t('queue.clearFilters')}
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-8">
            <Input
              aria-label={t('queue.searchPlaceholder')}
              placeholder={t('queue.searchPlaceholder')}
              value={search}
              startIcon={<Search className="h-4 w-4" aria-hidden="true" />}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
          <div className="sm:col-span-4">
            <Select
              aria-label={t('queue.typeFilter')}
              value={typeFilter}
              onChange={(e) =>
                updateParam('type', e.target.value === 'All' ? null : e.target.value)
              }
              options={[
                { value: 'All', label: tAdmin('common.all') },
                ...ADMIN_CONTENT_TYPES.map((ct) => ({
                  value: ct,
                  label: tAdmin(`contentTypes.${ct}`),
                })),
              ]}
            />
          </div>
        </div>
      </Card>

      <Table
        columns={columns}
        data={queueQuery.data?.items ?? []}
        keyExtractor={(row) => row.revisionId}
        caption={t('history.title')}
        loading={queueQuery.isLoading}
        error={queueQuery.isError ? getApiErrorMessage(queueQuery.error) : null}
        onRetry={() => void queueQuery.refetch()}
        emptyTitle={t('history.emptyTitle')}
        emptyDescription={t('history.emptyDesc')}
      />

      {queueQuery.data && (
        <Pagination
          page={page}
          pageSize={queueQuery.data.pageSize}
          totalCount={queueQuery.data.totalCount}
          onPageChange={(nextPage) => updateParam('page', nextPage <= 1 ? null : String(nextPage))}
        />
      )}
    </div>
  );
}
