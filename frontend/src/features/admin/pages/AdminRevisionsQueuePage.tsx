import { GitPullRequest, RotateCcw, Search } from 'lucide-react';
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
import { useDebouncedUrlSearch } from '../../../hooks/useDebouncedUrlSearch';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { formatDateTime, pickLocalized } from '../../../lib/utils/format';
import { RevisionStatusChip } from '../components/AdminStatusChip';
import { useAdminRevisionsQueueQuery } from '../hooks/useAdminQueries';
import { ADMIN_CONTENT_TYPES, type AdminContentListItem } from '../types';

const STATUS_TABS = ['Attention', 'PendingReview', 'ChangesRequested', 'Published', 'All'] as const;

export function AdminRevisionsQueuePage() {
  const { t, i18n } = useTranslation('admin');
  const {
    searchParams,
    setSearchParams,
    value: searchInput,
    debouncedValue: debouncedSearch,
    onChange: handleSearchChange,
    resetLocal: resetSearchLocal,
  } = useDebouncedUrlSearch(250);

  const statusFilter = searchParams.get('status') || 'Attention';
  const typeFilter = searchParams.get('type') || 'All';
  const page = Math.max(1, Number(searchParams.get('page') || 1));

  const queueQuery = useAdminRevisionsQueueQuery({
    status: statusFilter,
    type: typeFilter === 'All' ? undefined : typeFilter,
    search: debouncedSearch || undefined,
    page,
    pageSize: 10,
  });

  const updateParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, val]) => {
      if (val === null || val === '') next.delete(key);
      else next.set(key, val);
    });
    setSearchParams(next, { replace: true });
  };

  const counts = queueQuery.data?.counts ?? {
    pending: 0,
    changesRequested: 0,
    published: 0,
  };
  const attentionCount = counts.pending + counts.changesRequested;
  const allCount = attentionCount + counts.published;

  const getTabCount = (tab: (typeof STATUS_TABS)[number]) => {
    switch (tab) {
      case 'Attention':
        return attentionCount;
      case 'PendingReview':
        return counts.pending;
      case 'ChangesRequested':
        return counts.changesRequested;
      case 'Published':
        return counts.published;
      case 'All':
        return allCount;
    }
  };

  const hasActiveFilters =
    Boolean(searchInput.trim()) || statusFilter !== 'Attention' || typeFilter !== 'All';

  const handleClearFilters = () => {
    resetSearchLocal();
    setSearchParams({}, { replace: true });
  };

  const columns: TableColumn<AdminContentListItem>[] = [
    {
      key: 'type',
      header: t('revisionsQueue.columns.type'),
      render: (row) => (
        <Chip variant="neutral" size="sm">
          {t(`contentTypes.${row.contentType}`)}
        </Chip>
      ),
    },
    {
      key: 'item',
      header: t('revisionsQueue.columns.item'),
      isPrimaryMobile: true,
      render: (row) => {
        const feedback = pickLocalized(
          row.reviewerFeedback ?? '',
          row.reviewerFeedbackAr ?? undefined,
          i18n.language,
        );
        return (
          <div className="space-y-1 min-w-0">
            <div className="font-bold text-[var(--text)] truncate">
              {pickLocalized(row.title, row.titleAr, i18n.language)}
            </div>
            <div className="text-xs text-[var(--text-muted)] truncate">
              {pickLocalized(row.parentTitle, row.parentTitleAr, i18n.language)}
            </div>
            {row.revisionStatus === 'ChangesRequested' && feedback && (
              <div className="rounded-xl border border-[var(--butter-border)] bg-[var(--butter-surface)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--butter-ink)] line-clamp-2">
                {t('content.reviewerNotePrefix')} {feedback}
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: t('revisionsQueue.columns.status'),
      render: (row) => <RevisionStatusChip status={row.revisionStatus} />,
    },
    {
      key: 'updated',
      header: t('revisionsQueue.columns.updated'),
      render: (row) => (
        <span className="text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap">
          {formatDateTime(row.updatedAt, i18n.language)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: t('revisionsQueue.columns.actions'),
      align: 'end',
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {row.latestRevisionId && (
            <Link
              to={`/admin/revisions/${row.latestRevisionId}`}
              className="rounded-full bg-[var(--primary)] px-3 py-1.5 text-xs font-bold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] transition-colors"
            >
              {t('revisionsQueue.actions.inspect')}
            </Link>
          )}
          <Link
            to={`/admin/content/${row.contentType}/${row.id}`}
            className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:border-[var(--brand-teal)] transition-colors"
          >
            {t('revisionsQueue.actions.edit')}
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <GitPullRequest className="h-6 w-6 text-[var(--brand-teal)]" aria-hidden="true" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
              {t('revisionsQueue.title')}
            </h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">{t('revisionsQueue.subtitle')}</p>
        </div>
        <Chip variant="butter" size="sm">
          {t('revisionsQueue.tabs.Attention', { count: attentionCount })}
        </Chip>
      </div>

      <Card padding="md" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={statusFilter === tab}
                onClick={() => updateParams({ status: tab, page: null })}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer tabular-nums',
                  statusFilter === tab
                    ? 'bg-[var(--bezel)] text-[var(--text-on-bezel)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
                )}
              >
                {t(`revisionsQueue.tabs.${tab}`, { count: getTabCount(tab) })}
              </button>
            ))}
          </div>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={handleClearFilters}
            >
              {t('common.clearFilters')}
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-8">
            <Input
              aria-label={t('revisionsQueue.searchPlaceholder')}
              placeholder={t('revisionsQueue.searchPlaceholder')}
              value={searchInput}
              startIcon={<Search className="h-4 w-4" aria-hidden="true" />}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
          <div className="sm:col-span-4">
            <Select
              aria-label={t('revisionsQueue.typeFilter')}
              value={typeFilter}
              onChange={(e) =>
                updateParams({
                  type: e.target.value === 'All' ? null : e.target.value,
                  page: null,
                })
              }
              options={[
                { value: 'All', label: t('revisionsQueue.allTypes') },
                ...ADMIN_CONTENT_TYPES.map((ct) => ({
                  value: ct,
                  label: t(`contentTypes.${ct}`),
                })),
              ]}
            />
          </div>
        </div>
      </Card>

      <Table
        columns={columns}
        data={queueQuery.data?.items ?? []}
        keyExtractor={(row) => `${row.contentType}-${row.id}`}
        caption={t('revisionsQueue.title')}
        loading={queueQuery.isLoading}
        error={queueQuery.isError ? getApiErrorMessage(queueQuery.error) : null}
        onRetry={() => void queueQuery.refetch()}
        emptyTitle={t('revisionsQueue.emptyTitle')}
        emptyDescription={t('revisionsQueue.emptyDesc')}
      />

      {queueQuery.data && (
        <Pagination
          page={page}
          pageSize={queueQuery.data.pageSize}
          totalCount={queueQuery.data.totalCount}
          onPageChange={(nextPage) =>
            updateParams({ page: nextPage === 1 ? null : String(nextPage) })
          }
        />
      )}
    </div>
  );
}
