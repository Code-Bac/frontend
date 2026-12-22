import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Edit3,
  Flag,
  Flame,
  Heart,
  Lock,
  MessageCircle,
  MessageSquare,
  Search,
  Share2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDebouncedUrlSearch } from '../../../hooks/useDebouncedUrlSearch';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import {
  Button,
  Chip,
  ClayAvatar,
  ConfirmModal,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Pagination,
  Select,
  Skeleton,
  Textarea,
} from '../../../components/ui';
import { MarkdownContent } from '../../../components/ui/MarkdownContent';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { copyTextToClipboard, pickLocalized } from '../../../lib/utils/format';
import { studentApi } from '../api/studentApi';
import { CommunityDiscoveryRail } from '../community/CommunityDiscoveryRail';
import { formatRelativeTime } from '../community/communityUtils';
import { SocialPostCard } from '../community/SocialPostCard';
import { SocialPostComposer } from '../community/SocialPostComposer';
import { SocialReplyComposer } from '../community/SocialReplyComposer';
import { useCommunityBookmarks } from '../community/useCommunityBookmarks';
import { studentKeys, useAllCurriculumUnitsQuery } from '../hooks/useStudentQueries';

type FeedFilter = 'all' | 'unanswered' | 'solved' | 'saved' | 'challenges';
type FeedSort = 'latest' | 'popular';

export function CommunityListPage() {
  const { t, i18n } = useTranslation('student');
  const { user } = useAuth();
  const { pushToast } = useToast();
  const qc = useQueryClient();
  const userId = user?.id ?? 'guest';
  const {
    searchParams,
    setSearchParams,
    value: search,
    debouncedValue: debouncedSearch,
    onChange: handleSearchChange,
    clear: handleClearSearch,
    resetLocal: resetSearchLocal,
  } = useDebouncedUrlSearch(250);

  const rawFilter = searchParams.get('filter') ?? 'all';
  const feedFilter: FeedFilter =
    rawFilter === 'unanswered' ||
    rawFilter === 'solved' ||
    rawFilter === 'saved' ||
    rawFilter === 'challenges'
      ? rawFilter
      : 'all';
  const sort: FeedSort = searchParams.get('sort') === 'popular' ? 'popular' : 'latest';
  const lessonId = searchParams.get('lesson') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const { savedIds, toggleSave } = useCommunityBookmarks(userId);

  const updateParam = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (
        !v ||
        (k === 'filter' && v === 'all') ||
        (k === 'sort' && v === 'latest') ||
        (k === 'page' && v === '1')
      ) {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    });
    setSearchParams(next, { replace: true });
  };

  const setFeedFilter = (nextFilter: FeedFilter) => updateParam({ filter: nextFilter, page: '1' });
  const setSort = (nextSort: FeedSort) => updateParam({ sort: nextSort, page: '1' });
  const setLessonId = (nextLessonId: string) =>
    updateParam({ lesson: nextLessonId || null, page: '1' });
  const setPage = (nextPage: number) => updateParam({ page: String(nextPage) });

  const { units } = useAllCurriculumUnitsQuery();

  const topics = useMemo(
    () =>
      units.flatMap((u) =>
        u.lessons.map((l) => ({
          id: l.id,
          label: pickLocalized(l.title, l.titleAr, i18n.language),
        })),
      ),
    [i18n.language, units],
  );

  const apiStatus: 'all' | 'unanswered' | 'solved' =
    feedFilter === 'unanswered' || feedFilter === 'solved' ? feedFilter : 'all';

  const filters = {
    lessonId: lessonId || undefined,
    search: debouncedSearch || undefined,
    status: apiStatus,
    sort,
    page: feedFilter === 'saved' ? 1 : page,
    pageSize: feedFilter === 'saved' ? 50 : 10,
  };

  const postsQuery = useQuery({
    queryKey: studentKeys.communityPosts(filters),
    queryFn: () => studentApi.getCommunityPosts(filters),
    enabled: feedFilter !== 'challenges',
    placeholderData: keepPreviousData,
  });

  const likeMutation = useMutation({
    mutationFn: (postId: string) => studentApi.togglePostLike(postId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: studentKeys.communityPostsAll() });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const handleShare = async (postId: string) => {
    const shareUrl = `${window.location.origin}/app/community/${postId}`;
    const copied = await copyTextToClipboard(shareUrl);
    pushToast({
      tone: copied ? 'success' : 'info',
      title: copied ? t('community.actions.linkCopied') : shareUrl,
    });
  };

  const rawItems = postsQuery.data?.items ?? [];
  const visibleItems =
    feedFilter === 'saved' ? rawItems.filter((item) => savedIds.includes(item.id)) : rawItems;

  const summary = postsQuery.data?.summary;
  const headerQuestionsCount =
    feedFilter === 'saved'
      ? visibleItems.length
      : (postsQuery.data?.totalCount ?? summary?.totalQuestions ?? 0);
  const railTotalQuestions = summary?.totalQuestions ?? rawItems.length;
  const railSolvedQuestions =
    summary?.solvedQuestions ?? rawItems.filter((p) => p.hasBestAnswer).length;
  const railTopHelpers = summary?.topHelpers ?? [];

  const activeLessonLabel = topics.find((item) => item.id === lessonId)?.label;

  const filterPills: Array<{ id: FeedFilter; label: string; count?: number }> = [
    { id: 'all', label: t('community.filters.all') },
    { id: 'unanswered', label: t('community.filters.unanswered') },
    { id: 'solved', label: t('community.filters.solved') },
    { id: 'saved', label: t('community.filters.saved'), count: savedIds.length },
    { id: 'challenges', label: t('community.tabChallenges') },
  ];

  return (
    <div className="space-y-5">
      {/* Compact Social Header */}
      <header className="flex flex-col justify-between gap-3 rounded-[26px] border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4 shadow-bento sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
            </span>
            <h1 className="text-xl font-extrabold tracking-tight text-[var(--text)] sm:text-2xl">
              {t('community.title')}
            </h1>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
            {t('community.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Chip
            variant="ice"
            size="md"
            icon={<Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
            className="whitespace-nowrap tabular-nums"
          >
            {t('community.feed.questionsCount', { count: headerQuestionsCount })}
          </Chip>
        </div>
      </header>

      {/* 2-Column Social Layout: Main Feed (8 cols) + Discovery Rail (4 cols) */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          {/* 1. Inline Social Q&A Post Composer */}
          <SocialPostComposer
            onCreated={() => {
              resetSearchLocal();
              setSearchParams({}, { replace: true });
            }}
          />

          {/* 2. Search, Filter Pills & Sort Controls */}
          <div className="space-y-3 rounded-[26px] border border-[var(--border-subtle)] bg-[var(--surface)] p-4 shadow-bento">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    handleSearchChange(e.target.value);
                  }}
                  aria-label={t('community.filters.searchPlaceholder')}
                  placeholder={t('community.filters.searchPlaceholder')}
                  className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] py-2 pe-9 ps-10 text-xs font-semibold text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-teal)] focus:bg-[var(--surface)] focus:outline-none sm:text-sm"
                />
                {search && (
                  <button
                    type="button"
                    aria-label={t('community.filters.clearSearch')}
                    onClick={handleClearSearch}
                    className="absolute end-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--border-subtle)] hover:text-[var(--text)]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {feedFilter !== 'challenges' && (
                <div
                  role="group"
                  aria-label={t('community.filters.sortLabel')}
                  className="inline-flex shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-0.5 text-xs font-bold"
                >
                  <button
                    type="button"
                    aria-pressed={sort === 'latest'}
                    onClick={() => setSort('latest')}
                    className={cn(
                      'cursor-pointer rounded-full px-3 py-1.5 transition-colors',
                      sort === 'latest'
                        ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
                    )}
                  >
                    {t('community.filters.sortLatest')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={sort === 'popular'}
                    onClick={() => setSort('popular')}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 transition-colors',
                      sort === 'popular'
                        ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
                    )}
                  >
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('community.filters.sortPopular')}</span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                role="group"
                aria-label={t('community.filters.statusGroupLabel')}
                className="flex flex-wrap items-center gap-1.5"
              >
                {filterPills.map((pill) => {
                  const active = feedFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFeedFilter(pill.id)}
                      className={cn(
                        'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors',
                        active
                          ? 'bg-[var(--primary)] text-[var(--primary-fg)] shadow-xs'
                          : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
                      )}
                    >
                      {pill.id === 'challenges' && <Lock className="h-3 w-3" aria-hidden="true" />}
                      {pill.id === 'saved' && <Bookmark className="h-3 w-3" aria-hidden="true" />}
                      <span>{pill.label}</span>
                      {typeof pill.count === 'number' && pill.count > 0 && (
                        <span
                          className={cn(
                            'rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums',
                            active ? 'bg-white/20' : 'bg-[var(--surface)] text-[var(--text)]',
                          )}
                        >
                          {pill.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {lessonId && activeLessonLabel && (
                <button
                  type="button"
                  aria-label={`${t('community.rail.clearTopic')}: ${activeLessonLabel}`}
                  onClick={() => setLessonId('')}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--ice-halo-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--ice-halo-ink)] hover:opacity-90"
                >
                  <span>{activeLessonLabel}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* 3. Feed Stream */}
          {feedFilter === 'challenges' ? (
            <EmptyState
              icon={<Lock className="h-6 w-6" aria-hidden="true" />}
              title={t('community.challengesLockedTitle')}
              description={t('community.challengesLockedDesc')}
            />
          ) : postsQuery.isLoading ? (
            <div className="space-y-4">
              <Skeleton variant="card" className="h-48" />
              <Skeleton variant="card" className="h-48" />
            </div>
          ) : postsQuery.isError ? (
            <ErrorState onRetry={() => void postsQuery.refetch()} />
          ) : visibleItems.length === 0 ? (
            <EmptyState
              icon={
                feedFilter === 'saved' ? (
                  <Bookmark className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <MessageSquare className="h-6 w-6" aria-hidden="true" />
                )
              }
              title={
                feedFilter === 'saved'
                  ? t('community.filters.emptySavedTitle')
                  : t('community.emptyPosts')
              }
              description={
                feedFilter === 'saved' ? t('community.filters.emptySavedBody') : undefined
              }
            />
          ) : (
            <div className="space-y-4">
              {visibleItems.map((post) => (
                <SocialPostCard
                  key={post.id}
                  post={post}
                  isSaved={savedIds.includes(post.id)}
                  likePending={likeMutation.isPending && likeMutation.variables === post.id}
                  onToggleLike={(id) => likeMutation.mutate(id)}
                  onToggleSave={toggleSave}
                  onShare={(id) => void handleShare(id)}
                />
              ))}

              {feedFilter !== 'saved' && (
                <Pagination
                  page={postsQuery.data?.page ?? 1}
                  pageSize={postsQuery.data?.pageSize ?? 10}
                  totalCount={postsQuery.data?.totalCount ?? 0}
                  onPageChange={setPage}
                />
              )}
            </div>
          )}
        </div>

        {/* Sticky Discovery Side Rail */}
        <div className="xl:col-span-4">
          <CommunityDiscoveryRail
            topics={topics}
            selectedLessonId={lessonId}
            onSelectLesson={(nextId) => {
              updateParam({
                lesson: nextId || null,
                ...(feedFilter === 'challenges' ? { filter: 'all' } : {}),
                page: '1',
              });
            }}
            topHelpers={railTopHelpers}
            totalPostsCount={railTotalQuestions}
            solvedPostsCount={railSolvedQuestions}
          />
        </div>
      </div>
    </div>
  );
}

export function CommunityNewPostPage() {
  const { t } = useTranslation('student');
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link
        to="/app/community"
        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--brand-teal)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
        <span>{t('community.title')}</span>
      </Link>

      <SocialPostComposer
        defaultExpanded
        collapsible={false}
        onCreated={(createdId) => navigate(`/app/community/${createdId}`, { replace: true })}
      />
    </div>
  );
}

export function CommunityPostDetailPage() {
  const { postId = '' } = useParams();
  const { t, i18n } = useTranslation('student');
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { pushToast } = useToast();
  const userId = user?.id ?? 'guest';

  const { savedIds, toggleSave } = useCommunityBookmarks(userId);
  const { units } = useAllCurriculumUnitsQuery();

  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editLessonId, setEditLessonId] = useState('');
  const [deletePostOpen, setDeletePostOpen] = useState(false);
  const [deleteAnswerId, setDeleteAnswerId] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const postQuery = useQuery({
    queryKey: studentKeys.communityPost(postId),
    queryFn: () => studentApi.getCommunityPostDetail(postId),
    enabled: Boolean(postId),
  });

  const answerMutation = useMutation({
    mutationFn: (content: string) => studentApi.createCommunityAnswer(postId, content),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: studentKeys.communityPost(postId) });
      void qc.invalidateQueries({ queryKey: studentKeys.communityPostsAll() });
      pushToast({ tone: 'success', title: t('community.thread.answerPostedToast') });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const bestMutation = useMutation({
    mutationFn: (answerId: string) => studentApi.markBestAnswer(postId, answerId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: studentKeys.communityPost(postId) });
      void qc.invalidateQueries({ queryKey: studentKeys.communityPostsAll() });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const postLikeMutation = useMutation({
    mutationFn: () => studentApi.togglePostLike(postId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: studentKeys.communityPost(postId) });
      void qc.invalidateQueries({ queryKey: studentKeys.communityPostsAll() });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const answerLikeMutation = useMutation({
    mutationFn: (answerId: string) => studentApi.toggleAnswerLike(postId, answerId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: studentKeys.communityPost(postId) });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const editPostMutation = useMutation({
    mutationFn: () =>
      studentApi.updateCommunityPost(postId, {
        title: editTitle.trim(),
        content: editContent.trim(),
        lessonId: editLessonId || null,
      }),
    onSuccess: () => {
      setEditOpen(false);
      void qc.invalidateQueries({ queryKey: studentKeys.communityPost(postId) });
      void qc.invalidateQueries({ queryKey: studentKeys.communityPostsAll() });
      pushToast({ tone: 'success', title: t('community.moderation.postUpdatedToast') });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: () => studentApi.deleteCommunityPost(postId),
    onSuccess: () => {
      setDeletePostOpen(false);
      void qc.invalidateQueries({ queryKey: studentKeys.communityPostsAll() });
      pushToast({ tone: 'success', title: t('community.moderation.postDeletedToast') });
      navigate('/app/community', { replace: true });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const deleteAnswerMutation = useMutation({
    mutationFn: (answerId: string) => studentApi.deleteCommunityAnswer(postId, answerId),
    onSuccess: () => {
      setDeleteAnswerId(null);
      void qc.invalidateQueries({ queryKey: studentKeys.communityPost(postId) });
      void qc.invalidateQueries({ queryKey: studentKeys.communityPostsAll() });
      pushToast({ tone: 'success', title: t('community.moderation.answerDeletedToast') });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const reportMutation = useMutation({
    mutationFn: () => studentApi.reportCommunityContent(postId, { reason: reportReason.trim() }),
    onSuccess: () => {
      setReportOpen(false);
      setReportReason('');
      void qc.invalidateQueries({ queryKey: studentKeys.communityPost(postId) });
      pushToast({ tone: 'success', title: t('community.moderation.reportedToast') });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const lessonOptions = useMemo(
    () => [
      { value: '', label: t('community.noLessonTag') },
      ...units.flatMap((u) =>
        u.lessons.map((l) => ({
          value: l.id,
          label: pickLocalized(l.title, l.titleAr, i18n.language),
        })),
      ),
    ],
    [i18n.language, t, units],
  );

  if (postQuery.isLoading) return <Skeleton variant="card" className="h-64" />;
  if (postQuery.isError || !postQuery.data) {
    return <ErrorState onRetry={() => void postQuery.refetch()} />;
  }

  const post = postQuery.data;
  const isAuthor = Boolean(user && user.id === post.authorId);
  const isSaved = savedIds.includes(post.id);
  const lessonLabel = post.lessonTitle
    ? pickLocalized(post.lessonTitle, post.lessonTitleAr, i18n.language)
    : null;

  const sortedAnswers = [...post.answers].sort(
    (a, b) => Number(b.isBestAnswer) - Number(a.isBestAnswer),
  );

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/app/community/${post.id}`;
    const copied = await copyTextToClipboard(shareUrl);
    pushToast({
      tone: copied ? 'success' : 'info',
      title: copied ? t('community.actions.linkCopied') : shareUrl,
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to="/app/community"
        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--brand-teal)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
        <span>{t('community.title')}</span>
      </Link>

      {/* Social Question Hero Card */}
      <article className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-bento sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-[var(--surface-subtle)] ring-2 ring-[var(--border-subtle)]">
              <ClayAvatar avatarKey={post.authorAvatarKey} className="h-11 w-11" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-[var(--text)]">{post.authorName}</p>
              <time
                dateTime={post.createdAt}
                className="text-xs font-medium text-[var(--text-muted)]"
              >
                {formatRelativeTime(post.createdAt, i18n.language)}
              </time>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {lessonLabel && (
              <Chip variant="ice" size="sm">
                {lessonLabel}
              </Chip>
            )}
            {post.hasBestAnswer && (
              <Chip
                variant="success"
                size="sm"
                icon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                className="whitespace-nowrap"
              >
                {t('community.answeredBadge')}
              </Chip>
            )}
          </div>
        </div>

        <h1 className="mt-4 text-xl font-extrabold leading-snug text-[var(--text)] sm:text-2xl">
          {post.title}
        </h1>

        <div className="mt-3">
          <MarkdownContent content={post.content} />
        </div>

        {/* Social Action Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={postLikeMutation.isPending}
              aria-pressed={Boolean(post.likedByMe)}
              onClick={() => postLikeMutation.mutate()}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold tabular-nums transition-all active:scale-95',
                post.likedByMe
                  ? 'bg-[var(--danger-surface)] text-[var(--danger-ink)]'
                  : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
              )}
            >
              <Heart
                className={cn('h-4 w-4', post.likedByMe && 'fill-current')}
                aria-hidden="true"
              />
              <span>{post.likesCount ?? 0}</span>
              <span>{t('community.actions.helpful')}</span>
            </button>

            <a
              href="#answers"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-3.5 py-1.5 text-xs font-bold tabular-nums text-[var(--text-secondary)] transition-colors hover:text-[var(--text)]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{post.answers.length}</span>
              <span>{t('community.actions.answers')}</span>
            </a>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-pressed={isSaved}
              onClick={() => toggleSave(post.id)}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors',
                isSaved
                  ? 'bg-[var(--butter-surface)] text-[var(--butter-ink)]'
                  : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
              )}
            >
              <Bookmark className={cn('h-4 w-4', isSaved && 'fill-current')} aria-hidden="true" />
              <span>{isSaved ? t('community.actions.saved') : t('community.actions.save')}</span>
            </button>

            <button
              type="button"
              aria-label={t('community.actions.share')}
              title={t('community.actions.share')}
              onClick={() => void handleShare()}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text)]"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
            </button>

            {isAuthor ? (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Edit3 className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => {
                    setEditTitle(post.title);
                    setEditContent(post.content);
                    setEditLessonId(post.lessonId ?? '');
                    setEditOpen(true);
                  }}
                >
                  {t('community.moderation.editPost')}
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => setDeletePostOpen(true)}
                >
                  {t('community.moderation.deletePost')}
                </Button>
              </>
            ) : post.reportedByMe ? (
              <Chip variant="warning" size="sm">
                {t('community.moderation.reportedBadge')}
              </Chip>
            ) : (
              <button
                type="button"
                aria-label={t('community.moderation.report')}
                onClick={() => setReportOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-bold text-[var(--text-secondary)] transition-colors hover:bg-[var(--warning-surface)] hover:text-[var(--warning-ink)]"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('community.moderation.report')}</span>
              </button>
            )}
          </div>
        </div>
      </article>

      {/* Threaded Answers */}
      <section id="answers" className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-base font-extrabold text-[var(--text)]">
            {t('community.answersCount', { count: post.answers.length })}
          </h2>
        </div>

        {sortedAnswers.length === 0 ? (
          <EmptyState
            icon={<MessageCircle className="h-5 w-5" aria-hidden="true" />}
            title={t('community.thread.noAnswersTitle')}
            description={t('community.thread.noAnswersBody')}
          />
        ) : (
          sortedAnswers.map((ans) => (
            <article
              key={ans.id}
              className={cn(
                'rounded-[24px] border p-4 shadow-bento sm:p-5',
                ans.isBestAnswer
                  ? 'border-2 border-[var(--success-border)] bg-[var(--success-surface)]/25'
                  : 'border-[var(--border-subtle)] bg-[var(--surface)]',
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                    <ClayAvatar avatarKey={ans.authorAvatarKey} className="h-9 w-9" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-[var(--text)]">{ans.authorName}</p>
                    <time
                      dateTime={ans.createdAt}
                      className="text-[11px] font-medium text-[var(--text-muted)]"
                    >
                      {formatRelativeTime(ans.createdAt, i18n.language)}
                    </time>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {ans.isBestAnswer && (
                    <Chip
                      variant="success"
                      size="sm"
                      icon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      className="whitespace-nowrap"
                    >
                      {t('community.bestAnswerBadge')}
                    </Chip>
                  )}

                  {isAuthor && !ans.isBestAnswer && (
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={bestMutation.isPending && bestMutation.variables === ans.id}
                      onClick={() => bestMutation.mutate(ans.id)}
                    >
                      {t('community.markBestAnswer')}
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-3">
                <MarkdownContent content={ans.content} />
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
                <div>
                  {user && user.id === ans.authorId && (
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={
                        <Trash2
                          className="h-3.5 w-3.5 text-[var(--danger-ink)]"
                          aria-hidden="true"
                        />
                      }
                      onClick={() => setDeleteAnswerId(ans.id)}
                    >
                      {t('community.moderation.deleteAnswer')}
                    </Button>
                  )}
                </div>
                <button
                  type="button"
                  disabled={answerLikeMutation.isPending && answerLikeMutation.variables === ans.id}
                  aria-pressed={Boolean(ans.likedByMe)}
                  onClick={() => answerLikeMutation.mutate(ans.id)}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tabular-nums transition-colors',
                    ans.likedByMe
                      ? 'bg-[var(--danger-surface)] text-[var(--danger-ink)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]',
                  )}
                >
                  <Heart
                    className={cn('h-3.5 w-3.5', ans.likedByMe && 'fill-current')}
                    aria-hidden="true"
                  />
                  <span>{ans.likesCount ?? 0}</span>
                  <span>{t('community.actions.helpful')}</span>
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      {/* Upgraded Social Reply Composer */}
      <SocialReplyComposer
        isSubmitting={answerMutation.isPending}
        onSubmit={(content, reset) => {
          answerMutation.mutate(content, {
            onSuccess: () => reset(),
          });
        }}
      />

      {/* Edit Post Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={t('community.moderation.editModalTitle')}
        size="lg"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (editTitle.trim().length < 3 || editContent.trim().length < 3) return;
            editPostMutation.mutate();
          }}
          className="space-y-4"
        >
          <Input
            label={t('community.postTitleLabel')}
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            required
          />
          <Textarea
            label={t('community.postDetailsLabel')}
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows={5}
            required
          />
          <Select
            label={t('community.postLessonLabel')}
            value={editLessonId}
            onChange={(e) => setEditLessonId(e.target.value)}
            options={lessonOptions}
          />
          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setEditOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" loading={editPostMutation.isPending}>
              {t('community.moderation.saveChanges')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Post Confirm */}
      <ConfirmModal
        open={deletePostOpen}
        onClose={() => setDeletePostOpen(false)}
        onConfirm={() => deletePostMutation.mutate()}
        loading={deletePostMutation.isPending}
        tone="danger"
        title={t('community.moderation.confirmDeletePostTitle')}
        description={t('community.moderation.confirmDeletePostDesc')}
        confirmLabel={t('community.moderation.deletePost')}
      />

      {/* Delete Answer Confirm */}
      <ConfirmModal
        open={Boolean(deleteAnswerId)}
        onClose={() => setDeleteAnswerId(null)}
        onConfirm={() => {
          if (deleteAnswerId) deleteAnswerMutation.mutate(deleteAnswerId);
        }}
        loading={deleteAnswerMutation.isPending}
        tone="danger"
        title={t('community.moderation.confirmDeleteAnswerTitle')}
        description={t('community.moderation.confirmDeleteAnswerDesc')}
        confirmLabel={t('community.moderation.deleteAnswer')}
      />

      {/* Report Violation Modal */}
      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title={t('community.moderation.reportTitle')}
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (reportReason.trim().length < 3) return;
            reportMutation.mutate();
          }}
          className="space-y-4"
        >
          <p className="text-xs text-[var(--text-secondary)]">
            {t('community.moderation.reportDesc')}
          </p>
          <Textarea
            label={t('community.moderation.reportTitle')}
            placeholder={t('community.moderation.reportPlaceholder')}
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            rows={3}
            required
          />
          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setReportOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="danger" loading={reportMutation.isPending}>
              {t('community.moderation.reportSubmit')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
