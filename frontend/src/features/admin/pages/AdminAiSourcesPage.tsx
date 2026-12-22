import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Database,
  Layers,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../app/providers/ToastProvider';
import {
  Button,
  Card,
  Chip,
  ConfirmModal,
  Input,
  Pagination,
  Select,
  Table,
  type TableColumn,
} from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { formatDate } from '../../../lib/utils/format';
import { AiSourceStatusChip } from '../components/AdminStatusChip';
import {
  useAdminAiSourcesQuery,
  useCreateAiSourceMutation,
  useDeleteAiSourceMutation,
  useReindexAiSourceMutation,
} from '../hooks/useAdminQueries';
import type { AiKnowledgeSourceItem, AiSourceType } from '../types';

export function AdminAiSourcesPage() {
  const { t, i18n } = useTranslation('admin');
  const { pushToast } = useToast();

  const [page, setPage] = useState(1);
  const [title, setTitle] = useState('');
  const [sourceType, setSourceType] = useState<AiSourceType>('Textbook');
  const [urlOrReference, setUrlOrReference] = useState('');
  const [removeTarget, setRemoveTarget] = useState<AiKnowledgeSourceItem | null>(null);

  const sourcesQuery = useAdminAiSourcesQuery(page);
  const createMutation = useCreateAiSourceMutation();
  const reindexMutation = useReindexAiSourceMutation();
  const deleteMutation = useDeleteAiSourceMutation();

  const ragStats = useMemo(() => {
    if (sourcesQuery.data?.summary) {
      return {
        indexed: sourcesQuery.data.summary.indexedCount,
        pending: sourcesQuery.data.summary.pendingCount,
        failed: sourcesQuery.data.summary.failedCount,
        totalChunks: sourcesQuery.data.summary.totalChunks,
      };
    }
    const list = sourcesQuery.data?.items ?? [];
    const indexed = list.filter((s) => s.indexingStatus === 'Indexed').length;
    const pending = list.filter(
      (s) => s.indexingStatus === 'Pending' || s.indexingStatus === 'Indexing',
    ).length;
    const failed = list.filter((s) => s.indexingStatus === 'Failed').length;
    const totalChunks = list.reduce((sum, s) => sum + s.chunksCount, 0);
    return { indexed, pending, failed, totalChunks };
  }, [sourcesQuery.data]);

  const handleReindex = async (row: AiKnowledgeSourceItem) => {
    try {
      await reindexMutation.mutateAsync(row.id);
      pushToast({ tone: 'success', title: t('aiSources.reindexedToast', { title: row.title }) });
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !urlOrReference.trim()) return;
    try {
      await createMutation.mutateAsync({
        title: title.trim(),
        sourceType,
        urlOrReference: urlOrReference.trim(),
      });
      pushToast({ tone: 'success', title: t('aiSources.addedToast') });
      setTitle('');
      setUrlOrReference('');
      setPage(1);
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    try {
      await deleteMutation.mutateAsync(removeTarget.id);
      pushToast({ tone: 'success', title: t('aiSources.deletedToast') });
      setRemoveTarget(null);
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const columns: TableColumn<AiKnowledgeSourceItem>[] = [
    {
      key: 'source',
      header: t('aiSources.columns.source'),
      isPrimaryMobile: true,
      render: (row) => (
        <div className="space-y-0.5 min-w-0">
          <div className="font-bold text-[var(--text)]">{row.title}</div>
          <div className="font-mono text-xs text-[var(--text-muted)] break-all" dir="ltr">
            {row.urlOrReference}
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      header: t('aiSources.columns.type'),
      render: (row) => (
        <Chip variant="neutral" size="sm">
          {t(`aiSources.types.${row.sourceType}`)}
        </Chip>
      ),
    },
    {
      key: 'status',
      header: t('aiSources.columns.status'),
      render: (row) => <AiSourceStatusChip status={row.indexingStatus} />,
    },
    {
      key: 'chunks',
      header: t('aiSources.columns.chunks'),
      render: (row) => (
        <span className="text-xs font-bold tabular-nums text-[var(--text-secondary)]">
          {t('aiSources.chunksCount', { count: row.chunksCount })}
        </span>
      ),
    },
    {
      key: 'updated',
      header: t('aiSources.columns.updated'),
      render: (row) => (
        <span className="text-xs tabular-nums text-[var(--text-muted)]">
          {formatDate(row.updatedAt, i18n.language)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: t('aiSources.columns.actions'),
      align: 'end',
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <Button
            size="sm"
            variant={
              row.indexingStatus === 'Failed' || row.indexingStatus === 'Pending'
                ? 'secondary'
                : 'ghost'
            }
            loading={reindexMutation.isPending && reindexMutation.variables === row.id}
            disabled={reindexMutation.isPending}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => void handleReindex(row)}
          >
            {t('aiSources.reindexAction')}
          </Button>
          <Button
            size="sm"
            variant="danger"
            leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => setRemoveTarget(row)}
          >
            {t('aiSources.removeAction')}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
          {t('aiSources.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{t('aiSources.subtitle')}</p>
      </div>

      {/* RAG Health Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card padding="md">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="text-xs font-extrabold text-[var(--text-muted)]">
                {t('aiSources.summary.indexed')}
              </span>
              <div className="text-2xl font-extrabold font-mono text-[var(--text)]" dir="ltr">
                {ragStats.indexed}
              </div>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--success-surface)] text-[var(--success-ink)]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </Card>
        <Card padding="md">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="text-xs font-extrabold text-[var(--text-muted)]">
                {t('aiSources.summary.totalChunks')}
              </span>
              <div className="text-2xl font-extrabold font-mono text-[var(--text)]" dir="ltr">
                {ragStats.totalChunks.toLocaleString('en-US')}
              </div>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </Card>
        <Card padding="md">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="text-xs font-extrabold text-[var(--text-muted)]">
                {t('aiSources.summary.pending')}
              </span>
              <div className="text-2xl font-extrabold font-mono text-[var(--text)]" dir="ltr">
                {ragStats.pending}
              </div>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--butter-surface)] text-[var(--butter-ink)]">
              <Clock3 className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </Card>
        <Card padding="md">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="text-xs font-extrabold text-[var(--text-muted)]">
                {t('aiSources.summary.failed')}
              </span>
              <div className="text-2xl font-extrabold font-mono text-[var(--text)]" dir="ltr">
                {ragStats.failed}
              </div>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--danger-surface)] text-[var(--danger-ink)]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </Card>
      </div>

      {/* Add Source Card */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-[var(--text)]">{t('aiSources.addTitle')}</h2>
        </div>

        <form
          onSubmit={(e) => void handleAdd(e)}
          className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
        >
          <div className="sm:col-span-5">
            <Input
              label={t('aiSources.titleLabel')}
              placeholder={t('aiSources.titlePlaceholder')}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              label={t('aiSources.typeLabel')}
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as AiSourceType)}
              options={[
                { value: 'Textbook', label: t('aiSources.types.Textbook') },
                { value: 'CurriculumGuide', label: t('aiSources.types.CurriculumGuide') },
                { value: 'ApprovedNotes', label: t('aiSources.types.ApprovedNotes') },
              ]}
            />
          </div>
          <div className="sm:col-span-4">
            <Input
              label={t('aiSources.refLabel')}
              placeholder={t('aiSources.refPlaceholder')}
              dir="ltr"
              value={urlOrReference}
              onChange={(e) => setUrlOrReference(e.target.value)}
              required
            />
          </div>
          <div className="sm:col-span-12 flex justify-end">
            <Button
              type="submit"
              loading={createMutation.isPending}
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              {t('aiSources.addButton')}
            </Button>
          </div>
        </form>
      </Card>

      <Table
        columns={columns}
        data={sourcesQuery.data?.items ?? []}
        keyExtractor={(row) => row.id}
        caption={t('aiSources.title')}
        loading={sourcesQuery.isLoading}
        error={sourcesQuery.isError ? getApiErrorMessage(sourcesQuery.error) : null}
        onRetry={() => void sourcesQuery.refetch()}
        emptyTitle={t('aiSources.emptyTitle')}
        emptyDescription={t('aiSources.emptyDesc')}
      />

      {sourcesQuery.data && (
        <Pagination
          page={page}
          pageSize={sourcesQuery.data.pageSize}
          totalCount={sourcesQuery.data.totalCount}
          onPageChange={setPage}
        />
      )}

      {removeTarget && (
        <ConfirmModal
          open={Boolean(removeTarget)}
          onClose={() => setRemoveTarget(null)}
          loading={deleteMutation.isPending}
          tone="danger"
          title={t('aiSources.confirmRemoveTitle')}
          description={t('aiSources.confirmRemoveDesc', { title: removeTarget.title })}
          confirmLabel={t('aiSources.removeAction')}
          onConfirm={() => void handleConfirmRemove()}
        />
      )}
    </div>
  );
}
