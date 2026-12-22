import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Flag,
  MessageSquare,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserX,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../app/providers/ToastProvider';
import {
  Button,
  Card,
  Chip,
  ClayAvatar,
  ConfirmModal,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
  Skeleton,
  Textarea,
} from '../../../components/ui';
import { MarkdownContent } from '../../../components/ui/MarkdownContent';
import { useDebouncedUrlSearch } from '../../../hooks/useDebouncedUrlSearch';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { formatDateTime, pickLocalized } from '../../../lib/utils/format';
import {
  useAdminCommunityPostsQuery,
  useAdminCommunityReplyMutation,
  useAdminReferencesQuery,
  useAdminUserActionMutation,
  useDeleteCommunityItemMutation,
  useDismissCommunityReportsMutation,
} from '../hooks/useAdminQueries';

type DeleteTarget =
  { kind: 'post'; id: string; label: string } | { kind: 'answer'; id: string; label: string };

type SuspendTarget = { userId: string; authorName: string };

export function AdminCommunityPage() {
  const { t, i18n } = useTranslation('admin');
  const { pushToast } = useToast();

  const {
    value: search,
    debouncedValue: debouncedSearch,
    onChange: handleSearchChange,
    clear: clearSearch,
  } = useDebouncedUrlSearch(250);
  const [lessonId, setLessonId] = useState('All');
  const [resolutionFilter, setResolutionFilter] = useState<
    'all' | 'unanswered' | 'resolved' | 'reported'
  >('all');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<SuspendTarget | null>(null);
  const [replyOpenPostId, setReplyOpenPostId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  const refsQuery = useAdminReferencesQuery();
  const postsQuery = useAdminCommunityPostsQuery({
    lessonId: lessonId === 'All' ? undefined : lessonId,
    resolution: resolutionFilter === 'all' ? undefined : resolutionFilter,
    search: debouncedSearch || undefined,
    page,
    pageSize: 8,
  });
  const deleteMutation = useDeleteCommunityItemMutation();
  const replyMutation = useAdminCommunityReplyMutation();
  const dismissReportsMutation = useDismissCommunityReportsMutation();
  const userActionMutation = useAdminUserActionMutation();

  const visiblePosts = postsQuery.data?.items ?? [];
  const reportedCount = postsQuery.data?.reportedCount ?? 0;

  const hasActiveFilters =
    Boolean(search.trim()) || lessonId !== 'All' || resolutionFilter !== 'all';

  const handleClearFilters = () => {
    clearSearch();
    setLessonId('All');
    setResolutionFilter('all');
    setPage(1);
  };

  const handleSubmitReply = async (postId: string) => {
    const clean = replyDraft.trim();
    if (!clean) return;
    try {
      await replyMutation.mutateAsync({ postId, content: clean });
      pushToast({ tone: 'success', title: t('community.moderatorReply.sentToast') });
      setReplyDraft('');
      setReplyOpenPostId(null);
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const handleDismissReports = async (postId: string) => {
    try {
      await dismissReportsMutation.mutateAsync(postId);
      pushToast({ tone: 'success', title: t('community.reports.dismissedToast') });
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const handleConfirmSuspendAuthor = async () => {
    if (!suspendTarget) return;
    try {
      await userActionMutation.mutateAsync({ action: 'suspend', userId: suspendTarget.userId });
      pushToast({ tone: 'success', title: t('community.suspendAuthor.suspendedToast') });
      setSuspendTarget(null);
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync({ kind: deleteTarget.kind, id: deleteTarget.id });
      pushToast({
        tone: 'success',
        title:
          deleteTarget.kind === 'post'
            ? t('community.postDeletedToast')
            : t('community.answerDeletedToast'),
      });
      setDeleteTarget(null);
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
          {t('community.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{t('community.subtitle')}</p>
      </div>

      {/* Filters */}
      <Card padding="md" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'unanswered', 'resolved', 'reported'] as const).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={resolutionFilter === key}
                onClick={() => {
                  setResolutionFilter(key);
                  setPage(1);
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer',
                  resolutionFilter === key
                    ? 'bg-[var(--bezel)] text-[var(--text-on-bezel)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
                )}
              >
                {key === 'reported' && <Flag className="h-3 w-3" aria-hidden="true" />}
                <span>{t(`community.filters.${key}`)}</span>
                {key === 'reported' && reportedCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--danger-ink)] px-1 text-[10px] font-extrabold tabular-nums text-white">
                    {reportedCount}
                  </span>
                )}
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
              aria-label={t('community.searchPlaceholder')}
              placeholder={t('community.searchPlaceholder')}
              startIcon={<Search className="h-4 w-4" aria-hidden="true" />}
              value={search}
              onChange={(e) => {
                handleSearchChange(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="sm:col-span-4">
            <Select
              aria-label={t('community.lessonFilter')}
              value={lessonId}
              onChange={(e) => {
                setLessonId(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'All', label: t('community.allLessons') },
                ...(refsQuery.data?.lessons ?? []).map((l) => ({
                  value: l.id,
                  label: pickLocalized(l.title, l.titleAr, i18n.language),
                })),
              ]}
            />
          </div>
        </div>
      </Card>

      {postsQuery.isLoading ? (
        <div className="space-y-4">
          <Skeleton variant="card" />
          <Skeleton variant="card" />
        </div>
      ) : postsQuery.isError ? (
        <ErrorState onRetry={() => void postsQuery.refetch()} />
      ) : visiblePosts.length === 0 ? (
        <EmptyState title={t('community.emptyTitle')} description={t('community.emptyDesc')} />
      ) : (
        <div className="space-y-4">
          {visiblePosts.map((post) => (
            <Card key={post.id} padding="lg" className="space-y-4">
              {post.reportsCount > 0 && (
                <div className="rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-surface)] p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--danger-ink)]">
                      <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t('community.reports.bannerTitle')}</span>
                      <Chip variant="danger" size="sm">
                        {t('community.reports.badge', { count: post.reportsCount })}
                      </Chip>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={
                        dismissReportsMutation.isPending &&
                        dismissReportsMutation.variables === post.id
                      }
                      disabled={dismissReportsMutation.isPending}
                      leftIcon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      onClick={() => void handleDismissReports(post.id)}
                    >
                      {t('community.reports.dismissAction')}
                    </Button>
                  </div>
                  <div className="space-y-1.5">
                    {post.reports.map((rep) => (
                      <div
                        key={rep.id}
                        className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text)]"
                      >
                        <span>
                          <strong className="font-bold">{rep.reporterName}:</strong> {rep.reason}
                        </span>
                        <span className="tabular-nums text-[11px] text-[var(--text-muted)]">
                          {formatDateTime(rep.createdAt, i18n.language)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="h-7 w-7 overflow-hidden rounded-full bg-[var(--ice-halo-surface)] shrink-0">
                      <ClayAvatar
                        avatarKey={post.authorAvatarKey || 'youssef'}
                        className="h-7 w-7"
                      />
                    </span>
                    <span className="font-bold text-xs text-[var(--text)]">{post.authorName}</span>
                    {post.authorStatus && post.authorStatus !== 'Active' && (
                      <Chip variant="warning" size="sm">
                        {t(`status.${post.authorStatus}`)}
                      </Chip>
                    )}
                    {post.lessonTitle && (
                      <Chip variant="ice" size="sm">
                        {pickLocalized(
                          post.lessonTitle,
                          post.lessonTitleAr ?? undefined,
                          i18n.language,
                        )}
                      </Chip>
                    )}
                    <Chip variant="neutral" size="sm">
                      <MessageSquare className="h-3 w-3 me-1 inline" aria-hidden="true" />
                      {t('community.answersCount', { count: post.answerCount })}
                    </Chip>
                    <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                      {formatDateTime(post.createdAt, i18n.language)}
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold text-[var(--text)]">{post.title}</h2>
                  <div className="text-sm text-[var(--text-secondary)]">
                    <MarkdownContent content={post.content} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                    onClick={() => {
                      if (replyOpenPostId === post.id) {
                        setReplyOpenPostId(null);
                      } else {
                        setReplyOpenPostId(post.id);
                        setReplyDraft('');
                      }
                    }}
                  >
                    {t('community.moderatorReply.toggleButton')}
                  </Button>
                  {post.authorRole !== 'Admin' && post.authorStatus === 'Active' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<UserX className="h-3.5 w-3.5" aria-hidden="true" />}
                      onClick={() =>
                        setSuspendTarget({ userId: post.authorId, authorName: post.authorName })
                      }
                    >
                      {t('community.suspendAuthor.action')}
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="danger"
                    leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                    onClick={() =>
                      setDeleteTarget({ kind: 'post', id: post.id, label: post.title })
                    }
                  >
                    {t('community.deletePost')}
                  </Button>
                </div>
              </div>

              {replyOpenPostId === post.id && (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 space-y-2.5">
                  <Textarea
                    rows={3}
                    placeholder={t('community.moderatorReply.placeholder')}
                    aria-label={t('community.moderatorReply.placeholder')}
                    value={replyDraft}
                    onChange={(e) => setReplyDraft(e.target.value)}
                  />
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setReplyOpenPostId(null);
                        setReplyDraft('');
                      }}
                    >
                      {t('common.cancel')}
                    </Button>
                    <Button
                      size="sm"
                      loading={replyMutation.isPending}
                      disabled={!replyDraft.trim()}
                      leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
                      onClick={() => void handleSubmitReply(post.id)}
                    >
                      {t('community.moderatorReply.submitButton')}
                    </Button>
                  </div>
                </div>
              )}

              {/* Answers moderation list */}
              <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                {post.answers.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">{t('community.noAnswers')}</p>
                ) : (
                  post.answers.map((ans) => (
                    <div
                      key={ans.id}
                      className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3"
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="h-6 w-6 overflow-hidden rounded-full bg-[var(--ice-halo-surface)] shrink-0">
                            <ClayAvatar
                              avatarKey={ans.authorAvatarKey || 'youssef'}
                              className="h-6 w-6"
                            />
                          </span>
                          <span className="text-xs font-bold text-[var(--text)]">
                            {ans.authorName}
                          </span>
                          {ans.isModeratorReply && (
                            <Chip variant="teal" size="sm">
                              <ShieldCheck className="h-3 w-3 me-1 inline" aria-hidden="true" />
                              {t('community.moderatorReply.moderatorBadge')}
                            </Chip>
                          )}
                          {ans.isBestAnswer && (
                            <Chip variant="success" size="sm">
                              <Award className="h-3 w-3 me-1 inline" aria-hidden="true" />
                              {t('community.bestAnswerBadge')}
                            </Chip>
                          )}
                          <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                            {formatDateTime(ans.createdAt, i18n.language)}
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm text-[var(--text-secondary)]">
                          <MarkdownContent content={ans.content} />
                        </div>
                      </div>

                      <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={<Trash2 className="h-3.5 w-3.5 text-[var(--danger-ink)]" />}
                        onClick={() =>
                          setDeleteTarget({ kind: 'answer', id: ans.id, label: ans.authorName })
                        }
                      >
                        {t('community.deleteAnswer')}
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {postsQuery.data && (
        <Pagination
          page={page}
          pageSize={postsQuery.data.pageSize}
          totalCount={postsQuery.data.totalCount}
          onPageChange={setPage}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          loading={deleteMutation.isPending}
          tone="danger"
          title={
            deleteTarget.kind === 'post'
              ? t('community.confirmDeletePostTitle')
              : t('community.confirmDeleteAnswerTitle')
          }
          description={
            deleteTarget.kind === 'post'
              ? t('community.confirmDeletePostDesc', { title: deleteTarget.label })
              : t('community.confirmDeleteAnswerDesc', { author: deleteTarget.label })
          }
          confirmLabel={t('common.delete')}
          onConfirm={() => void handleConfirmDelete()}
        />
      )}
      {suspendTarget && (
        <ConfirmModal
          open={Boolean(suspendTarget)}
          onClose={() => setSuspendTarget(null)}
          loading={userActionMutation.isPending}
          tone="danger"
          title={t('community.suspendAuthor.confirmTitle', { name: suspendTarget.authorName })}
          description={t('community.suspendAuthor.confirmDesc')}
          confirmLabel={t('community.suspendAuthor.action')}
          onConfirm={() => void handleConfirmSuspendAuthor()}
        />
      )}
    </div>
  );
}
