import { useState } from 'react';
import { CheckCircle2, Clock3, Eye, FileWarning, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Card,
  Chip,
  Input,
  Pagination,
  Select,
  Table,
  type TableColumn,
} from '../../../components/ui';
import { buttonClasses } from '../../../components/ui/buttonStyles';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { formatDateTime } from '../../../lib/utils/format';
import { RevisionStatusChip } from '../../admin/components/AdminStatusChip';
import { ADMIN_CONTENT_TYPES } from '../../admin/types';
import { useReviewerQueueQuery } from '../hooks/useReviewerQueries';
import type { ReviewerRevisionQueueItem } from '../types';

export function ReviewerQueuePage() {
  const { t, i18n } = useTranslation('reviewer');
  const { t: tAdmin } = useTranslation('admin');
  const [searchParams, setSearchParams] = useSearchParams();

  const statusFilter = searchParams.get('status') || 'PendingReview';
  const typeFilter = searchParams.get('type') || 'All';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const [search, setSearch] = useState('');

  const queueQuery = useReviewerQueueQuery({
    status: statusFilter,
    type: typeFilter === 'All' ? undefined : typeFilter,
    search: search.trim() || undefined,
    page,
    pageSize: 10,
  });

  const setFilterParam = (key: 'status' | 'type', val: string) => {
    const sp = new URLSearchParams(searchParams);
    sp.delete('page');
    if ((key === 'status' && val === 'PendingReview') || (key === 'type' && val === 'All')) {
      sp.delete(key);
    } else {
      sp.set(key, val);
    }
    setSearchParams(sp, { replace: true });
  };

  const setPage = (nextPage: number) => {
    const sp = new URLSearchParams(searchParams);
    if (nextPage <= 1) sp.delete('page');
    else sp.set('page', String(nextPage));
    setSearchParams(sp, { replace: true });
  };

  const counts = queueQuery.data?.counts ?? { pending: 0, changesRequested: 0, published: 0 };

  const columns: TableColumn<ReviewerRevisionQueueItem>[] = [
    {
      key: 'title',
      header: t('queue.columns.title'),
      isPrimaryMobile: true,
      render: (row) => (
        <div className="space-y-0.5 min-w-0">
          <div className="font-bold text-[var(--text)] truncate max-w-md">{row.title}</div>
          <div className="text-xs text-[var(--text-muted)] truncate">{row.parentTitle}</div>
        </div>
      ),
    },
    {
      key: 'type',
      header: t('queue.columns.type'),
      render: (row) => (
        <Chip variant="neutral" size="sm">
          {tAdmin(`contentTypes.${row.contentType}`)}
        </Chip>
      ),
    },
    {
      key: 'revision',
      header: t('queue.columns.revision'),
      render: (row) => (
        <Chip variant="ice" size="sm">
          #{row.revisionNumber}
        </Chip>
      ),
    },
    {
      key: 'status',
      header: t('queue.columns.status'),
      render: (row) => <RevisionStatusChip status={row.status} />,
    },
    {
      key: 'submitted',
      header: t('queue.columns.submitted'),
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-muted)] whitespace-nowrap">
          {formatDateTime(row.createdAt, i18n.language)}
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
          className={buttonClasses({
            variant: row.status === 'PendingReview' ? 'primary' : 'outline',
            size: 'sm',
          })}
        >
          <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t('queue.inspectAction')}</span>
        </Link>
      ),
    },
  ];

  const kpis = [
    {
      label: t('queue.kpis.pending'),
      value: counts.pending,
      status: 'PendingReview',
      icon: Clock3,
      accent: 'bg-[var(--butter-surface)] text-[var(--butter-ink)]',
    },
    {
      label: t('queue.kpis.changesRequested'),
      value: counts.changesRequested,
      status: 'ChangesRequested',
      icon: FileWarning,
      accent: 'bg-[var(--lavender-surface)] text-[var(--lavender-ink)]',
    },
    {
      label: t('queue.kpis.published'),
      value: counts.published,
      status: 'Published',
      icon: CheckCircle2,
      accent: 'bg-[var(--success-surface)] text-[var(--success-ink)]',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
          {t('queue.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{t('queue.subtitle')}</p>
      </div>

      {/* KPI Quick Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const active = statusFilter === kpi.status;
          return (
            <button
              key={kpi.status}
              type="button"
              aria-pressed={active}
              onClick={() => setFilterParam('status', kpi.status)}
              className="text-start cursor-pointer"
            >
              <Card
                padding="md"
                className={
                  active
                    ? 'border-2 border-[var(--brand-teal)]'
                    : 'hover:border-[var(--brand-teal)] transition-colors'
                }
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {kpi.label}
                    </span>
                    <div className="text-3xl font-extrabold font-mono text-[var(--text)]">
                      {kpi.value}
                    </div>
                  </div>
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-2xl ${kpi.accent}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </Card>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <Card padding="md">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-6">
            <Input
              aria-label={t('queue.searchPlaceholder')}
              placeholder={t('queue.searchPlaceholder')}
              startIcon={<Search className="h-4 w-4" aria-hidden="true" />}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              aria-label={t('queue.statusFilter')}
              value={statusFilter}
              onChange={(e) => setFilterParam('status', e.target.value)}
              options={[
                { value: 'PendingReview', label: t('queue.statuses.PendingReview') },
                { value: 'ChangesRequested', label: t('queue.statuses.ChangesRequested') },
                { value: 'Published', label: t('queue.statuses.Published') },
                { value: 'All', label: t('queue.statuses.All') },
              ]}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              aria-label={t('queue.typeFilter')}
              value={typeFilter}
              onChange={(e) => setFilterParam('type', e.target.value)}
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
        caption={t('queue.title')}
        loading={queueQuery.isLoading}
        error={queueQuery.isError ? getApiErrorMessage(queueQuery.error) : null}
        onRetry={() => void queueQuery.refetch()}
        emptyTitle={t('queue.emptyTitle')}
        emptyDescription={t('queue.emptyDesc')}
      />

      {queueQuery.data && (
        <Pagination
          page={page}
          pageSize={queueQuery.data.pageSize}
          totalCount={queueQuery.data.totalCount}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
