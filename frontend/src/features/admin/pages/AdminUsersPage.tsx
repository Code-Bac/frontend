import { useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Eye,
  KeyRound,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import {
  Button,
  Card,
  Chip,
  ClayAvatar,
  ConfirmModal,
  Drawer,
  ErrorState,
  Input,
  Modal,
  Pagination,
  Select,
  Skeleton,
  Table,
  type TableColumn,
} from '../../../components/ui';
import { useDebouncedUrlSearch } from '../../../hooks/useDebouncedUrlSearch';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { formatDate, formatDateTime, pickLocalized } from '../../../lib/utils/format';
import { isStrongPassword } from '../../../lib/validation/password';
import { PasswordChecklist } from '../../auth/components/PasswordChecklist';
import { AccountStatusChip } from '../components/AdminStatusChip';
import {
  useAdminUserActionMutation,
  useAdminUserDetailQuery,
  useAdminUsersQuery,
  useCreateReviewerMutation,
  useTriggerPasswordResetMutation,
} from '../hooks/useAdminQueries';
import type { AdminUserItem } from '../types';
import { getAuditActionDisplay } from '../utils/auditLabels';

type PendingUserAction = {
  action: 'suspend' | 'ban' | 'promote';
  target: AdminUserItem;
};

export function AdminUsersPage() {
  const { t, i18n } = useTranslation('admin');
  const { user: currentAdmin } = useAuth();
  const { pushToast } = useToast();
  const {
    searchParams,
    setSearchParams,
    value: search,
    debouncedValue: debouncedSearch,
    onChange: handleSearchChange,
    resetLocal: resetSearchLocal,
  } = useDebouncedUrlSearch(250);

  const roleFilter = searchParams.get('role') || 'All';
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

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
    search: debouncedSearch || undefined,
    page,
    pageSize: 10,
  });

  const userDetailQuery = useAdminUserDetailQuery(selectedUserId);
  const actionMutation = useAdminUserActionMutation();
  const createReviewerMutation = useCreateReviewerMutation();
  const resetPasswordMutation = useTriggerPasswordResetMutation();

  const handleRoleChange = (nextRole: string) => {
    setPage(1);
    const sp = new URLSearchParams(searchParams);
    if (nextRole === 'All') sp.delete('role');
    else sp.set('role', nextRole);
    setSearchParams(sp, { replace: true });
  };

  const hasActiveFilters = Boolean(search.trim()) || roleFilter !== 'All' || statusFilter !== 'All';

  const handleClearFilters = () => {
    resetSearchLocal();
    setStatusFilter('All');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const handleSendPasswordReset = async (userId: string) => {
    try {
      const res = await resetPasswordMutation.mutateAsync(userId);
      pushToast({
        tone: 'success',
        title: t('users.details.resetPasswordSentToast', { email: res.email }),
      });
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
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
                <button
                  type="button"
                  onClick={() => setSelectedUserId(row.id)}
                  className="font-bold text-[var(--text)] truncate hover:text-[var(--brand-teal)] hover:underline cursor-pointer text-start"
                >
                  {row.fullName}
                </button>
                {isSelf && (
                  <Chip variant="ice" size="sm">
                    {t('users.youTag')}
                  </Chip>
                )}
              </div>
              <div className="text-xs text-[var(--text-muted)] font-mono truncate" dir="ltr">
                {row.email}
              </div>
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
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => setSelectedUserId(row.id)}
            >
              {t('users.details.viewDetails')}
            </Button>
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
                handleSearchChange(e.target.value);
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

      {/* User Details Drawer */}
      <Drawer
        open={Boolean(selectedUserId)}
        onClose={() => setSelectedUserId(null)}
        title={userDetailQuery.data?.fullName ?? t('users.details.drawerTitle')}
        subtitle={userDetailQuery.data?.email}
        size="md"
        footer={
          userDetailQuery.data ? (
            <div className="flex flex-wrap items-center justify-between gap-2 w-full">
              <Button
                size="sm"
                variant="secondary"
                loading={resetPasswordMutation.isPending}
                leftIcon={<KeyRound className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => void handleSendPasswordReset(userDetailQuery.data!.id)}
              >
                {t('users.details.resetPassword')}
              </Button>
              {userDetailQuery.data.accountStatus === 'Active' ? (
                <Button
                  size="sm"
                  variant="danger"
                  disabled={
                    currentAdmin?.id === userDetailQuery.data.id || actionMutation.isPending
                  }
                  onClick={() => {
                    const target = userDetailQuery.data!;
                    setSelectedUserId(null);
                    setPendingAction({ action: 'suspend', target });
                  }}
                >
                  {t('users.actions.suspend')}
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="primary"
                  disabled={actionMutation.isPending}
                  onClick={() => void executeUserAction('reactivate', userDetailQuery.data!)}
                >
                  {t('users.actions.reactivate')}
                </Button>
              )}
            </div>
          ) : undefined
        }
      >
        {userDetailQuery.isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : userDetailQuery.isError ? (
          <ErrorState
            message={getApiErrorMessage(userDetailQuery.error)}
            onRetry={() => void userDetailQuery.refetch()}
          />
        ) : userDetailQuery.data ? (
          <div className="space-y-5">
            {/* Identity Summary */}
            <div className="flex items-center gap-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
              <span className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[var(--ice-halo-surface)]">
                <ClayAvatar
                  avatarKey={userDetailQuery.data.avatarKey || 'youssef'}
                  className="h-14 w-14"
                />
              </span>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Chip variant="teal" size="sm">
                    {t(`users.roles.${userDetailQuery.data.role}`)}
                  </Chip>
                  <AccountStatusChip status={userDetailQuery.data.accountStatus} />
                  <Chip
                    variant={userDetailQuery.data.emailVerified ? 'success' : 'neutral'}
                    size="sm"
                  >
                    {userDetailQuery.data.emailVerified
                      ? t('users.verifiedTag')
                      : t('users.unverifiedTag')}
                  </Chip>
                </div>
                <div className="text-xs font-mono text-[var(--text-muted)] truncate" dir="ltr">
                  {userDetailQuery.data.email}
                </div>
                <div className="text-[11px] tabular-nums text-[var(--text-muted)]">
                  {t('users.columns.joined')}:{' '}
                  {formatDate(userDetailQuery.data.createdAt, i18n.language)}
                </div>
              </div>
            </div>

            {/* Academic info (if any) */}
            {(userDetailQuery.data.schoolName ||
              userDetailQuery.data.grade ||
              userDetailQuery.data.studyType) && (
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold text-[var(--text-muted)] uppercase">
                  {t('users.details.academicSection')}
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {userDetailQuery.data.schoolName && (
                    <div className="rounded-xl bg-[var(--surface-subtle)] p-3">
                      <div className="text-[var(--text-muted)]">{t('users.details.school')}</div>
                      <div className="font-bold text-[var(--text)] mt-0.5">
                        {userDetailQuery.data.schoolName}
                      </div>
                    </div>
                  )}
                  {userDetailQuery.data.grade && (
                    <div className="rounded-xl bg-[var(--surface-subtle)] p-3">
                      <div className="text-[var(--text-muted)]">{t('users.details.grade')}</div>
                      <div className="font-bold text-[var(--text)] mt-0.5">
                        {userDetailQuery.data.grade}
                      </div>
                    </div>
                  )}
                  {userDetailQuery.data.studyType && (
                    <div className="rounded-xl bg-[var(--surface-subtle)] p-3">
                      <div className="text-[var(--text-muted)]">{t('users.details.studyType')}</div>
                      <div className="font-bold text-[var(--text)] mt-0.5">
                        {userDetailQuery.data.studyType}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Role-specific metrics */}
            {userDetailQuery.data.studentStats && (
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold text-[var(--text-muted)]">
                  {t('users.details.roleMetrics')}
                </h3>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3">
                    <div className="text-[var(--text-muted)]">{t('users.details.points')}</div>
                    <div className="text-lg font-extrabold tabular-nums text-[var(--text)] mt-0.5">
                      {userDetailQuery.data.studentStats.totalPoints}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3">
                    <div className="text-[var(--text-muted)]">{t('users.details.streak')}</div>
                    <div className="text-lg font-extrabold tabular-nums text-[var(--text)] mt-0.5">
                      {userDetailQuery.data.studentStats.currentStreak} /{' '}
                      {userDetailQuery.data.studentStats.longestStreak}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3">
                    <div className="text-[var(--text-muted)]">
                      {t('users.details.completedLessons')}
                    </div>
                    <div className="text-lg font-extrabold tabular-nums text-[var(--text)] mt-0.5">
                      {userDetailQuery.data.studentStats.completedLessons}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3">
                    <div className="text-[var(--text-muted)]">
                      {t('users.details.communityPosts')}
                    </div>
                    <div className="text-lg font-extrabold tabular-nums text-[var(--text)] mt-0.5">
                      {userDetailQuery.data.studentStats.communityPostsCount}
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs flex items-center justify-between gap-2">
                  <span className="text-[var(--text-muted)]">
                    {t('users.details.linkedParent')}
                  </span>
                  <span className="font-bold text-[var(--text)]">
                    {userDetailQuery.data.studentStats.linkedParentName ||
                      t('users.details.notLinked')}
                  </span>
                </div>
              </div>
            )}

            {userDetailQuery.data.linkedStudents && (
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold text-[var(--text-muted)]">
                  {t('users.details.linkedStudents')}
                </h3>
                {userDetailQuery.data.linkedStudents.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    {t('users.details.noLinkedStudents')}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {userDetailQuery.data.linkedStudents.map((child) => (
                      <div
                        key={child.id}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-[var(--text)] truncate">
                            {child.fullName}
                          </div>
                          <div
                            className="font-mono text-[11px] text-[var(--text-muted)] truncate"
                            dir="ltr"
                          >
                            {child.email}
                          </div>
                        </div>
                        <Chip variant="ice" size="sm">
                          {child.totalPoints} XP
                        </Chip>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {userDetailQuery.data.reviewerStats && (
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold text-[var(--text-muted)]">
                  {t('users.details.roleMetrics')}
                </h3>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 text-center">
                    <div className="text-[var(--text-muted)]">
                      {t('users.details.reviewsTotal')}
                    </div>
                    <div className="text-lg font-extrabold tabular-nums text-[var(--text)] mt-0.5">
                      {userDetailQuery.data.reviewerStats.totalReviews}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 text-center">
                    <div className="text-[var(--text-muted)]">{t('users.details.approved')}</div>
                    <div className="text-lg font-extrabold tabular-nums text-[var(--success-ink)] mt-0.5">
                      {userDetailQuery.data.reviewerStats.approvedCount}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 text-center">
                    <div className="text-[var(--text-muted)]">
                      {t('users.details.changesRequested')}
                    </div>
                    <div className="text-lg font-extrabold tabular-nums text-[var(--butter-ink)] mt-0.5">
                      {userDetailQuery.data.reviewerStats.changesRequestedCount}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Recent Audit Logs */}
            <div className="space-y-2">
              <h3 className="text-xs font-extrabold text-[var(--text-muted)]">
                {t('users.details.recentActivity')}
              </h3>
              {userDetailQuery.data.recentAuditLogs.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  {t('users.details.noRecentActivity')}
                </p>
              ) : (
                <div className="space-y-2">
                  {userDetailQuery.data.recentAuditLogs.map((log) => {
                    const meta = getAuditActionDisplay(log.action, t);
                    return (
                      <div
                        key={log.logId}
                        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Chip variant={meta.variant} size="sm">
                            {meta.label}
                          </Chip>
                          <span className="tabular-nums text-[10px] text-[var(--text-muted)]">
                            {formatDateTime(log.loggedAt, i18n.language)}
                          </span>
                        </div>
                        <div className="font-semibold text-[var(--text)] truncate">
                          {log.entityTitle
                            ? pickLocalized(log.entityTitle, log.entityTitleAr, i18n.language)
                            : log.entityId}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Drawer>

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
          description={
            pendingAction.action === 'promote' && pendingAction.target.role === 'Student'
              ? `${t('users.confirm.promoteDesc')} ${t('users.details.promoteStudentWarning')}`
              : t(`users.confirm.${pendingAction.action}Desc`)
          }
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
            showPasswordToggle
            autoComplete="new-password"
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
