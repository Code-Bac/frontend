import { useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Card,
  Chip,
  Input,
  Pagination,
  Select,
  Table,
  type TableColumn,
} from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { formatDateTime } from '../../../lib/utils/format';
import { useAdminAuditLogsQuery } from '../hooks/useAdminQueries';
import { ADMIN_CONTENT_TYPES, type AdminAuditLogItem } from '../types';

export function AdminAuditLogPage() {
  const { t, i18n } = useTranslation('admin');
  const [entityType, setEntityType] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const logsQuery = useAdminAuditLogsQuery({
    entityType: entityType === 'All' ? undefined : entityType,
    search: search.trim() || undefined,
    page,
    pageSize: 12,
  });

  const columns: TableColumn<AdminAuditLogItem>[] = [
    {
      key: 'time',
      header: t('auditLog.columns.time'),
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-muted)] whitespace-nowrap">
          {formatDateTime(row.loggedAt, i18n.language)}
        </span>
      ),
    },
    {
      key: 'actor',
      header: t('auditLog.columns.actor'),
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-sm text-[var(--text)]">{row.actorName}</span>
          <Chip variant={row.actorRole === 'Reviewer' ? 'lavender' : 'teal'} size="sm">
            {t(`users.roles.${row.actorRole}`)}
          </Chip>
        </div>
      ),
    },
    {
      key: 'action',
      header: t('auditLog.columns.action'),
      isPrimaryMobile: true,
      render: (row) => (
        <Chip variant="ice" size="sm">
          <span className="font-mono">{row.action}</span>
        </Chip>
      ),
    },
    {
      key: 'entity',
      header: t('auditLog.columns.entity'),
      render: (row) => (
        <div className="space-y-0.5">
          <div className="text-sm font-bold text-[var(--text)]">
            {row.entityTitle || row.entityId}
          </div>
          <div className="font-mono text-[11px] text-[var(--text-muted)]">
            {row.entityType} · {row.entityId}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
          {t('auditLog.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{t('auditLog.subtitle')}</p>
      </div>

      <Card padding="md">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-8">
            <Input
              aria-label={t('auditLog.searchPlaceholder')}
              placeholder={t('auditLog.searchPlaceholder')}
              startIcon={<Search className="h-4 w-4" aria-hidden="true" />}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="sm:col-span-4">
            <Select
              aria-label={t('auditLog.entityFilter')}
              value={entityType}
              onChange={(e) => {
                setEntityType(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'All', label: t('common.all') },
                { value: 'users', label: t('auditLog.entities.users') },
                { value: 'community', label: t('auditLog.entities.community') },
                { value: 'ai-sources', label: t('auditLog.entities.ai-sources') },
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
        data={logsQuery.data?.items ?? []}
        keyExtractor={(row) => row.logId}
        caption={t('auditLog.title')}
        loading={logsQuery.isLoading}
        error={logsQuery.isError ? getApiErrorMessage(logsQuery.error) : null}
        onRetry={() => void logsQuery.refetch()}
        emptyTitle={t('auditLog.emptyTitle')}
        emptyDescription={t('auditLog.emptyDesc')}
      />

      {logsQuery.data && (
        <Pagination
          page={page}
          pageSize={logsQuery.data.pageSize}
          totalCount={logsQuery.data.totalCount}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
