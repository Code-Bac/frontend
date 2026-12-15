import { useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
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
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { formatDateTime, pickLocalized } from '../../../lib/utils/format';
import { useAdminAuditLogsQuery } from '../hooks/useAdminQueries';
import { ADMIN_CONTENT_TYPES, type AdminAuditLogItem } from '../types';
import {
  AUDIT_FILTER_ACTIONS,
  getAuditActionDisplay,
  getAuditEntityLabel,
} from '../utils/auditLabels';

export function AdminAuditLogPage() {
  const { t, i18n } = useTranslation('admin');
  const [entityType, setEntityType] = useState('All');
  const [actionFilter, setActionFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const logsQuery = useAdminAuditLogsQuery({
    entityType: entityType === 'All' ? undefined : entityType,
    action: actionFilter === 'All' ? undefined : actionFilter,
    search: search.trim() || undefined,
    page,
    pageSize: 12,
  });

  const hasActiveFilters = Boolean(search.trim()) || entityType !== 'All' || actionFilter !== 'All';

  const handleClearFilters = () => {
    setSearch('');
    setEntityType('All');
    setActionFilter('All');
    setPage(1);
  };

  const columns: TableColumn<AdminAuditLogItem>[] = [
    {
      key: 'time',
      header: t('auditLog.columns.time'),
      render: (row) => (
        <span className="text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap">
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
      render: (row) => {
        const meta = getAuditActionDisplay(row.action, t);
        return (
          <div className="space-y-0.5">
            <Chip variant={meta.variant} size="sm">
              {meta.label}
            </Chip>
            <div className="font-mono text-[10px] text-[var(--text-muted)]" dir="ltr">
              {row.action}
            </div>
          </div>
        );
      },
    },
    {
      key: 'entity',
      header: t('auditLog.columns.entity'),
      render: (row) => (
        <div className="space-y-0.5">
          <div className="text-sm font-bold text-[var(--text)]">
            {row.entityTitle
              ? pickLocalized(row.entityTitle, row.entityTitleAr, i18n.language)
              : row.entityId}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            <span className="font-bold">{getAuditEntityLabel(row.entityType, t)}</span> ·{' '}
            <span className="font-mono" dir="ltr">
              {row.entityId}
            </span>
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
          <div className={hasActiveFilters ? 'sm:col-span-4' : 'sm:col-span-6'}>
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
          <div className="sm:col-span-3">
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
          <div className="sm:col-span-3">
            <Select
              aria-label={t('auditLog.actionFilter')}
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'All', label: t('auditLog.allActions') },
                ...AUDIT_FILTER_ACTIONS.map((code) => ({
                  value: code,
                  label: getAuditActionDisplay(code, t).label,
                })),
              ]}
            />
          </div>
          {hasActiveFilters && (
            <div className="sm:col-span-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={handleClearFilters}
              >
                {t('common.clearFilters')}
              </Button>
            </div>
          )}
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
