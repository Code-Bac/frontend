import { useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import {
  Button,
  Card,
  Chip,
  ClayAvatar,
  ConfirmModal,
  Input,
  Modal,
  Pagination,
  Select,
  Table,
  type TableColumn,
} from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { formatDate } from '../../../lib/utils/format';
import { isStrongPassword } from '../../../lib/validation/password';
import { PasswordChecklist } from '../../auth/components/PasswordChecklist';
import { AccountStatusChip } from '../components/AdminStatusChip';
import {
  useAdminUserActionMutation,
  useAdminUsersQuery,
  useCreateReviewerMutation,
} from '../hooks/useAdminQueries';
import type { AdminUserItem } from '../types';

type PendingUserAction = {
  action: 'suspend' | 'ban' | 'promote';
  target: AdminUserItem;
};

export function AdminUsersPage() {
  const { t, i18n } = useTranslation('admin');
  const { user: currentAdmin } = useAuth();
  const { pushToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const roleFilter = searchParams.get('role') || 'All';
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [pendingAction, setPendingAction] = useState<PendingUserAction | null>(null);
  const [reviewerModalOpen, setReviewerModalOpen] = useState(false);
  const [revName, setRevName] = useState('');
  const [revEmail, setRevEmail] = useState('');
  const [revPassword, setRevPassword] = useState('');
  const [revError, setRevError] = useState<string | null>(null);

  const closeReviewerModal = () => {
    setReviewerModalOpen(false);
    setRevName('');
    setRevEmail('');
    setRevPassword('');
    setRevError(null);
  };

  const usersQuery = useAdminUsersQuery({
    role: roleFilter === 'All' ? undefined : roleFilter,
    accountStatus: statusFilter === 'All' ? undefined : statusFilter,
    search: search.trim() || undefined,
    page,
    pageSize: 10,
  });

  const actionMutation = useAdminUserActionMutation();
  const createReviewerMutation = useCreateReviewerMutation();

  const handleRoleChange = (nextRole: string) => {
    setPage(1);
    const sp = new URLSearchParams(searchParams);
    if (nextRole === 'All') sp.delete('role');
    else sp.set('role', nextRole);
    setSearchParams(sp, { replace: true });
  };

  const hasActiveFilters = Boolean(search.trim()) || roleFilter !== 'All' || statusFilter !== 'All';

  const handleClearFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const executeUserAction = async (
    action: 'suspend' | 'ban' | 'reactivate' | 'promote',
    target: AdminUserItem,
  ) => {
    try {
      await actionMutation.mutateAsync({ action, userId: target.id });
      pushToast({ tone: 'success', title: t(`users.toasts.${action}`) });
      setPendingAction(null);
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const handleCreateReviewer = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = revName.trim();
    const cleanEmail = revEmail.trim();
    if (cleanName.length < 2) {
      setRevError(t('users.modal.validationName'));
      return;
    }
    if (!cleanEmail.includes('@')) {
      setRevError(t('users.modal.validationEmail'));
      return;
    }
    if (!isStrongPassword(revPassword)) {
      setRevError(t('users.modal.validationPassword'));
      return;
    }
    setRevError(null);
    try {
      await createReviewerMutation.mutateAsync({
        fullName: cleanName,
        email: cleanEmail,
        password: revPassword,
      });
      pushToast({ tone: 'success', title: t('users.toasts.reviewerCreated') });
      closeReviewerModal();
    } catch (err) {
      setRevError(getApiErrorMessage(err));
    }
  };

  const columns: TableColumn<AdminUserItem>[] = [
    {
      key: 'user',
      header: t('users.columns.user'),
      isPrimaryMobile: true,
      render: (row) => {
        const isSelf = currentAdmin?.id === row.id;
        return (
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[var(--ice-halo-surface)]">
              <ClayAvatar avatarKey={row.avatarKey || 'youssef'} className="h-9 w-9" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[var(--text)] truncate">{row.fullName}</span>
                {isSelf && (
                  <Chip variant="ice" size="sm">
                    {t('users.youTag')}
                  </Chip>
                )}
              </div>
              <div className="text-xs text-[var(--text-muted)] font-mono truncate">{row.email}</div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'role',
      header: t('users.columns.role'),
      render: (row) => (
        <Chip
          variant={
            row.role === 'Admin'
              ? 'teal'
              : row.role === 'Reviewer'
                ? 'lavender'
                : row.role === 'Parent'
                  ? 'butter'
                  : 'neutral'
          }
          size="sm"
        >
          {t(`users.roles.${row.role}`)}
        </Chip>
      ),
    },
    {
      key: 'status',
      header: t('users.columns.status'),
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <AccountStatusChip status={row.accountStatus} />
          {!row.emailVerified && (
            <Chip variant="neutral" size="sm">
              {t('users.unverifiedTag')}
            </Chip>
          )}
        </div>
      ),
    },
    {
      key: 'joined',
      header: t('users.columns.joined'),
      render: (row) => (
        <span className="text-xs tabular-nums text-[var(--text-muted)]">
          {formatDate(row.createdAt, i18n.language)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: t('users.columns.actions'),
      align: 'end',
      render: (row) => {
        const isSelf = currentAdmin?.id === row.id;
        return (
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {row.accountStatus === 'Active' ? (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={isSelf || actionMutation.isPending}
                  title={isSelf ? t('users.selfProtectionHint') : undefined}
                  leftIcon={<UserX className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => setPendingAction({ action: 'suspend', target: row })}
                >
                  {t('users.actions.suspend')}
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={isSelf || actionMutation.isPending}
                  title={isSelf ? t('users.selfProtectionHint') : undefined}
                  leftIcon={<Ban className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => setPendingAction({ action: 'ban', target: row })}
                >
                  {t('users.actions.ban')}
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                variant="secondary"
                disabled={actionMutation.isPending}
                leftIcon={<UserCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => void executeUserAction('reactivate', row)}
              >
                {t('users.actions.reactivate')}
              </Button>
            )}

            {row.role !== 'Reviewer' && row.role !== 'Admin' && (
              <Button
                size="sm"
                variant="ghost"
                disabled={row.accountStatus !== 'Active' || actionMutation.isPending}
                leftIcon={<ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => setPendingAction({ action: 'promote', target: row })}
              >
                {t('users.actions.promote')}
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
            {t('users.title')}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('users.subtitle')}</p>
        </div>
        <Button
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={() => {
            setRevError(null);
            setReviewerModalOpen(true);
          }}
        >
          {t('users.createReviewer')}
        </Button>
      </div>

      {/* Filter Bar */}
      <Card padding="md" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Student', 'Parent', 'Reviewer', 'Admin'] as const).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={roleFilter === r}
                onClick={() => handleRoleChange(r)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer',
                  roleFilter === r
                    ? 'bg-[var(--bezel)] text-[var(--text-on-bezel)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
                )}
              >
                {t(`users.roles.${r}`)}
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
          <div className="sm:col-span-6">
            <Input
              aria-label={t('users.searchPlaceholder')}
              placeholder={t('users.searchPlaceholder')}
              value={search}
              startIcon={<Search className="h-4 w-4" aria-hidden="true" />}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              aria-label={t('users.roleFilter')}
              value={roleFilter}
              onChange={(e) => handleRoleChange(e.target.value)}
              options={[
                { value: 'All', label: t('users.roles.All') },
                { value: 'Student', label: t('users.roles.Student') },
                { value: 'Parent', label: t('users.roles.Parent') },
                { value: 'Reviewer', label: t('users.roles.Reviewer') },
                { value: 'Admin', label: t('users.roles.Admin') },
              ]}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              aria-label={t('users.statusFilter')}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'All', label: t('users.allStatuses') },
                { value: 'Active', label: t('status.Active') },
                { value: 'Suspended', label: t('status.Suspended') },
                { value: 'Banned', label: t('status.Banned') },
              ]}
            />
          </div>
        </div>
      </Card>

      <Table
        columns={columns}
        data={usersQuery.data?.items ?? []}
        keyExtractor={(u) => u.id}
        caption={t('users.title')}
        loading={usersQuery.isLoading}
        error={usersQuery.isError ? getApiErrorMessage(usersQuery.error) : null}
        onRetry={() => void usersQuery.refetch()}
        emptyTitle={t('users.emptyTitle')}
        emptyDescription={t('users.emptyDesc')}
      />

      {usersQuery.data && (
        <Pagination
          page={page}
          pageSize={usersQuery.data.pageSize}
          totalCount={usersQuery.data.totalCount}
          onPageChange={setPage}
        />
      )}

      {/* Confirmation Modal */}
      {pendingAction && (
        <ConfirmModal
          open={Boolean(pendingAction)}
          onClose={() => setPendingAction(null)}
          loading={actionMutation.isPending}
          tone={pendingAction.action === 'promote' ? 'primary' : 'danger'}
          title={t(`users.confirm.${pendingAction.action}Title`, {
            name: pendingAction.target.fullName,
          })}
          description={t(`users.confirm.${pendingAction.action}Desc`)}
          confirmLabel={t(`users.actions.${pendingAction.action}`)}
          onConfirm={() => void executeUserAction(pendingAction.action, pendingAction.target)}
        />
      )}

      {/* Create Reviewer Modal */}
      <Modal
        open={reviewerModalOpen}
        onClose={closeReviewerModal}
        title={t('users.modal.title')}
        size="md"
        badge={
          <Chip variant="lavender" size="sm">
            {t('users.roles.Reviewer')}
          </Chip>
        }
      >
        <form onSubmit={(e) => void handleCreateReviewer(e)} className="space-y-4">
          <p className="text-xs text-[var(--text-muted)]">{t('users.modal.subtitle')}</p>

          <Input
            label={t('users.modal.fullName')}
            value={revName}
            onChange={(e) => setRevName(e.target.value)}
            required
          />
          <Input
            label={t('users.modal.email')}
            type="email"
            dir="ltr"
            value={revEmail}
            onChange={(e) => setRevEmail(e.target.value)}
            required
          />
          <Input
            label={t('users.modal.password')}
            type="password"
            value={revPassword}
            onChange={(e) => setRevPassword(e.target.value)}
            required
          />

          <PasswordChecklist password={revPassword} />

          {revError && (
            <div
              role="alert"
              className="rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-surface)] px-3.5 py-2.5 text-xs font-bold text-[var(--danger-ink)]"
            >
              {revError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={closeReviewerModal}>
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              loading={createReviewerMutation.isPending}
              leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            >
              {t('users.modal.submit')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
