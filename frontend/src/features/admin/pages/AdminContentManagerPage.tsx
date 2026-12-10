import { useState } from 'react';
import { Edit3, MessageSquareWarning, Plus, RotateCcw, Search, Send, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useToast } from '../../../app/providers/ToastProvider';
import {
  Button,
  Card,
  ConfirmModal,
  Input,
  Pagination,
  Select,
  Table,
  Tabs,
  type TableColumn,
} from '../../../components/ui';
import { buttonClasses } from '../../../components/ui/buttonStyles';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { formatDate } from '../../../lib/utils/format';
import { RevisionStatusChip } from '../components/AdminStatusChip';
import {
  useAdminContentListQuery,
  useDeleteOrRestoreContentMutation,
  useSubmitRevisionMutation,
} from '../hooks/useAdminQueries';
import { ADMIN_CONTENT_TYPES, type AdminContentListItem, type AdminContentType } from '../types';

function isContentType(val?: string): val is AdminContentType {
  return Boolean(val && (ADMIN_CONTENT_TYPES as readonly string[]).includes(val));
}

export function AdminContentManagerPage() {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t, i18n } = useTranslation('admin');
  const { pushToast } = useToast();

  const validType = isContentType(type);
  const activeType: AdminContentType = validType ? type : 'subjects';
  const statusFilter = searchParams.get('status') || 'All';
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<AdminContentListItem | null>(null);

  const listQuery = useAdminContentListQuery(
    activeType,
    {
      status: statusFilter === 'All' ? undefined : statusFilter,
      search: search.trim() || undefined,
      page,
      pageSize: 10,
    },
    validType,
  );

  const deleteRestore = useDeleteOrRestoreContentMutation(activeType);
  const submitRevision = useSubmitRevisionMutation();

  if (!validType) {
    return <Navigate to="/admin/content/subjects" replace />;
  }

  const handleStatusChange = (next: string) => {
    setPage(1);
    const sp = new URLSearchParams(searchParams);
    if (next === 'All') sp.delete('status');
    else sp.set('status', next);
    setSearchParams(sp, { replace: true });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteRestore.mutateAsync({ id: deleteTarget.id, action: 'delete' });
      pushToast({ tone: 'success', title: t('content.toasts.deleted') });
      setDeleteTarget(null);
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const handleRestore = async (row: AdminContentListItem) => {
    try {
      await deleteRestore.mutateAsync({ id: row.id, action: 'restore' });
      pushToast({ tone: 'success', title: t('content.toasts.restored') });
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const handleQuickSubmit = async (revisionId: string) => {
    try {
      await submitRevision.mutateAsync(revisionId);
      pushToast({ tone: 'success', title: t('content.toasts.submitted') });
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const tabItems = ADMIN_CONTENT_TYPES.map((ct) => ({
    value: ct,
    label: t(`contentTypes.${ct}`),
  }));

  const columns: TableColumn<AdminContentListItem>[] = [
    {
      key: 'title',
      header: t('content.columns.title'),
      isPrimaryMobile: true,
      render: (row) => (
        <div className="space-y-0.5 min-w-0">
          <div className="font-bold text-[var(--text)] truncate max-w-md">{row.title}</div>
          {row.summaryMeta && (
            <div className="font-mono text-[11px] text-[var(--text-muted)]">{row.summaryMeta}</div>
          )}
        </div>
      ),
    },
    {
      key: 'parent',
      header: t('content.columns.parent'),
      render: (row) => (
        <span className="text-xs font-semibold text-[var(--text-secondary)]">
          {row.parentTitle}
        </span>
      ),
    },
    {
      key: 'status',
      header: t('content.columns.status'),
      render: (row) => <RevisionStatusChip status={row.revisionStatus} />,
    },
    {
      key: 'updated',
      header: t('content.columns.updated'),
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {formatDate(row.updatedAt, i18n.language)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: t('content.columns.actions'),
      align: 'end',
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {row.revisionStatus === 'ChangesRequested' && row.latestRevisionId && (
            <Link
              to={`/admin/revisions/${row.latestRevisionId}`}
              className={buttonClasses({ variant: 'secondary', size: 'sm' })}
            >
              <MessageSquareWarning className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('content.actions.feedback')}</span>
            </Link>
          )}

          {!row.isDeleted && (
            <Link
              to={`/admin/content/${activeType}/${row.id}`}
              className={buttonClasses({ variant: 'ghost', size: 'sm' })}
            >
              <Edit3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('content.actions.edit')}</span>
            </Link>
          )}

          {row.revisionStatus === 'ChangesRequested' && row.latestRevisionId && (
            <Button
              size="sm"
              variant="ghost"
              disabled={submitRevision.isPending}
              leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => void handleQuickSubmit(row.latestRevisionId!)}
            >
              {t('content.actions.submitReview')}
            </Button>
          )}

          {row.isDeleted ? (
            <Button
              size="sm"
              variant="secondary"
              disabled={deleteRestore.isPending}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => void handleRestore(row)}
            >
              {t('content.actions.restore')}
            </Button>
          ) : (
            <Button
              size="sm"
              variant="danger"
              disabled={deleteRestore.isPending}
              leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => setDeleteTarget(row)}
            >
              {t('content.actions.softDelete')}
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
            {t('content.title')}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('content.subtitle')}</p>
        </div>

        <Link
          to={`/admin/content/${activeType}/new`}
          className={buttonClasses({ variant: 'primary', size: 'md' })}
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t('content.newButton', { type: t(`contentTypes.${activeType}`) })}</span>
        </Link>
      </div>

      {/* 10 Content Type Tabs */}
      <div className="overflow-x-auto pb-1">
        <Tabs
          items={tabItems}
          value={activeType}
          ariaLabel={t('content.title')}
          variant="pills"
          onChange={(nextType) => {
            setPage(1);
            navigate(`/admin/content/${nextType}`);
          }}
        />
      </div>

      {/* Filters */}
      <Card padding="md">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-8">
            <Input
              aria-label={t('content.searchPlaceholder')}
              placeholder={t('content.searchPlaceholder')}
              value={search}
              startIcon={<Search className="h-4 w-4" aria-hidden="true" />}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="sm:col-span-4">
            <Select
              aria-label={t('content.statusFilter')}
              value={statusFilter}
              onChange={(e) => handleStatusChange(e.target.value)}
              options={[
                { value: 'All', label: t('common.all') },
                { value: 'Published', label: t('status.Published') },
                { value: 'PendingReview', label: t('status.PendingReview') },
                { value: 'ChangesRequested', label: t('status.ChangesRequested') },
                { value: 'Deleted', label: t('status.Deleted') },
              ]}
            />
          </div>
        </div>
      </Card>

      <Table
        columns={columns}
        data={listQuery.data?.items ?? []}
        keyExtractor={(row) => `${row.contentType}-${row.id}`}
        caption={t(`contentTypes.${activeType}`)}
        loading={listQuery.isLoading}
        error={listQuery.isError ? getApiErrorMessage(listQuery.error) : null}
        onRetry={() => void listQuery.refetch()}
        emptyTitle={t('content.emptyTitle', { type: t(`contentTypes.${activeType}`) })}
        emptyDescription={t('content.emptyDesc')}
      />

      {listQuery.data && (
        <Pagination
          page={page}
          pageSize={listQuery.data.pageSize}
          totalCount={listQuery.data.totalCount}
          onPageChange={setPage}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          loading={deleteRestore.isPending}
          tone="danger"
          title={t('content.confirmDeleteTitle', { title: deleteTarget.title })}
          description={t('content.confirmDeleteDesc')}
          confirmLabel={t('content.actions.softDelete')}
          onConfirm={() => void handleConfirmDelete()}
        />
      )}
    </div>
  );
}
