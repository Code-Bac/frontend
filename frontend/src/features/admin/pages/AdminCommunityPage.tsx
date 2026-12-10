import { useState } from 'react';
import { Award, MessageSquare, Search, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../app/providers/ToastProvider';
import {
  Button,
  Card,
  Chip,
  ConfirmModal,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
  Skeleton,
} from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { formatDateTime } from '../../../lib/utils/format';
import {
  useAdminCommunityPostsQuery,
  useAdminReferencesQuery,
  useDeleteCommunityItemMutation,
} from '../hooks/useAdminQueries';

type DeleteTarget =
  { kind: 'post'; id: string; label: string } | { kind: 'answer'; id: string; label: string };

export function AdminCommunityPage() {
  const { t, i18n } = useTranslation('admin');
  const { pushToast } = useToast();

  const [search, setSearch] = useState('');
  const [lessonId, setLessonId] = useState('All');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  const refsQuery = useAdminReferencesQuery();
  const postsQuery = useAdminCommunityPostsQuery({
    lessonId: lessonId === 'All' ? undefined : lessonId,
    search: search.trim() || undefined,
    page,
    pageSize: 8,
  });
  const deleteMutation = useDeleteCommunityItemMutation();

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
      <Card padding="md">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-8">
            <Input
              aria-label={t('community.searchPlaceholder')}
              placeholder={t('community.searchPlaceholder')}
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
              aria-label={t('community.lessonFilter')}
              value={lessonId}
              onChange={(e) => {
                setLessonId(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'All', label: t('community.allLessons') },
                ...(refsQuery.data?.lessons ?? []).map((l) => ({ value: l.id, label: l.title })),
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
      ) : (postsQuery.data?.items.length ?? 0) === 0 ? (
        <EmptyState title={t('community.emptyTitle')} description={t('community.emptyDesc')} />
      ) : (
        <div className="space-y-4">
          {postsQuery.data!.items.map((post) => (
            <Card key={post.id} padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-xs text-[var(--text)]">{post.authorName}</span>
                    {post.lessonTitle && (
                      <Chip variant="ice" size="sm">
                        {post.lessonTitle}
                      </Chip>
                    )}
                    <Chip variant="neutral" size="sm">
                      <MessageSquare className="h-3 w-3 me-1 inline" aria-hidden="true" />
                      {t('community.answersCount', { count: post.answerCount })}
                    </Chip>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {formatDateTime(post.createdAt, i18n.language)}
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold text-[var(--text)]">{post.title}</h2>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {post.content}
                  </p>
                </div>

                <Button
                  size="sm"
                  variant="danger"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => setDeleteTarget({ kind: 'post', id: post.id, label: post.title })}
                >
                  {t('community.deletePost')}
                </Button>
              </div>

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
                          <span className="text-xs font-bold text-[var(--text)]">
                            {ans.authorName}
                          </span>
                          {ans.isBestAnswer && (
                            <Chip variant="success" size="sm">
                              <Award className="h-3 w-3 me-1 inline" aria-hidden="true" />
                              {t('community.bestAnswerBadge')}
                            </Chip>
                          )}
                          <span className="font-mono text-[11px] text-[var(--text-muted)]">
                            {formatDateTime(ans.createdAt, i18n.language)}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                          {ans.content}
                        </p>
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
    </div>
  );
}
