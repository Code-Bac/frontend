import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CheckCircle2, Lock, MessageSquare, Plus, Send } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import {
  Button,
  Card,
  Chip,
  ClayAvatar,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Pagination,
  Select,
  Skeleton,
  Tabs,
  Textarea,
} from '../../../components/ui';
import { MarkdownContent } from '../../../components/ui/MarkdownContent';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { formatDate } from '../../../lib/utils/format';
import { studentApi } from '../api/studentApi';
import { studentKeys, useAllCurriculumUnitsQuery } from '../hooks/useStudentQueries';

function useLessonFilterOptions(firstLabel: string) {
  const { i18n } = useTranslation('student');
  const isAr = i18n.language.startsWith('ar');
  const { units } = useAllCurriculumUnitsQuery();

  return useMemo(() => {
    const lessonOptions = units.flatMap((u) =>
      u.lessons.map((l) => ({
        value: l.id,
        label: isAr ? l.titleAr : l.title,
      })),
    );
    return [{ value: '', label: firstLabel }, ...lessonOptions];
  }, [firstLabel, isAr, units]);
}

function NewCommunityPostForm({
  onCreated,
  onCancel,
}: {
  onCreated: (postId: string) => void;
  onCancel?: () => void;
}) {
  const { t } = useTranslation('student');
  const qc = useQueryClient();
  const { pushToast } = useToast();
  const lessonOptions = useLessonFilterOptions(t('community.noLessonTag'));

  const schema = z.object({
    title: z.string().trim().min(4, t('community.validation.titleRequired')),
    content: z.string().trim().min(8, t('community.validation.contentRequired')),
    lessonId: z.string().optional(),
  });
  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', content: '', lessonId: '' },
  });

  const createMutation = useMutation({
    mutationFn: (values: FormValues) =>
      studentApi.createCommunityPost({
        title: values.title,
        content: values.content,
        lessonId: values.lessonId || null,
      }),
    onSuccess: (created) => {
      reset();
      void qc.invalidateQueries({ queryKey: studentKeys.all });
      onCreated(created.id);
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  return (
    <form
      onSubmit={handleSubmit((vals) => createMutation.mutate(vals))}
      noValidate
      className="space-y-4"
    >
      <Input
        label={t('community.postTitleLabel')}
        placeholder={t('community.postTitlePlaceholder')}
        error={errors.title?.message}
        required
        {...register('title')}
      />

      <Select
        label={t('community.postLessonLabel')}
        options={lessonOptions}
        {...register('lessonId')}
      />

      <Textarea
        label={t('community.postDetailsLabel')}
        placeholder={t('community.postDetailsPlaceholder')}
        error={errors.content?.message}
        required
        rows={5}
        {...register('content')}
      />

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
        )}
        <Button type="submit" shimmer loading={createMutation.isPending}>
          {t('community.publishPost')}
        </Button>
      </div>
    </form>
  );
}

export function CommunityListPage() {
  const { t, i18n } = useTranslation('student');
  const navigate = useNavigate();
  const [tab, setTab] = useState<'discussions' | 'challenges'>('discussions');
  const [lessonId, setLessonId] = useState('');
  const [page, setPage] = useState(1);
  const [newPostOpen, setNewPostOpen] = useState(false);

  const lessonFilterOptions = useLessonFilterOptions(t('community.allLessons'));
  const filters = { lessonId: lessonId || undefined, page, pageSize: 10 };
  const postsQuery = useQuery({
    queryKey: studentKeys.communityPosts(filters),
    queryFn: () => studentApi.getCommunityPosts(filters),
    enabled: tab === 'discussions',
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
            {t('community.title')}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('community.subtitle')}</p>
        </div>

        <Button onClick={() => setNewPostOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t('community.newPost')}</span>
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Tabs
          ariaLabel={t('community.title')}
          value={tab}
          onChange={setTab}
          items={[
            { value: 'discussions', label: t('community.tabDiscussions') },
            {
              value: 'challenges',
              label: `${t('community.tabChallenges')} (${t('common.comingLater')})`,
              disabled: false,
            },
          ]}
        />

        {tab === 'discussions' && (
          <Select
            aria-label={t('community.allLessons')}
            value={lessonId}
            onChange={(e) => {
              setLessonId(e.target.value);
              setPage(1);
            }}
            options={lessonFilterOptions}
            variant="pill"
            className="sm:w-72"
          />
        )}
      </div>

      {tab === 'challenges' ? (
        <EmptyState
          icon={<Lock className="h-6 w-6" aria-hidden="true" />}
          title={t('community.challengesLockedTitle')}
          description={t('community.challengesLockedDesc')}
        />
      ) : postsQuery.isLoading ? (
        <div className="space-y-3">
          <Skeleton variant="card" />
          <Skeleton variant="card" />
        </div>
      ) : postsQuery.isError ? (
        <ErrorState onRetry={() => void postsQuery.refetch()} />
      ) : (postsQuery.data?.items ?? []).length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-6 w-6" aria-hidden="true" />}
          title={t('community.emptyPosts')}
        />
      ) : (
        <div className="space-y-3">
          {(postsQuery.data?.items ?? []).map((post) => (
            <Link
              key={post.id}
              to={`/app/community/${post.id}`}
              className="block rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-bento transition-all hover:border-[var(--brand-teal)] hover:-translate-y-0.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex flex-wrap items-center gap-2">
                  {post.lessonTitle && (
                    <Chip variant="ice" size="sm">
                      {post.lessonTitle}
                    </Chip>
                  )}
                  {post.hasBestAnswer && (
                    <Chip variant="success" size="sm">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      <span>{t('community.answeredBadge')}</span>
                    </Chip>
                  )}
                </div>
                <Chip variant="neutral" size="sm">
                  {t('community.answersCount', { count: post.answerCount })}
                </Chip>
              </div>

              <h2 className="text-base sm:text-lg font-extrabold text-[var(--text)]">
                {post.title}
              </h2>

              <div className="mt-3 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <div className="h-6 w-6 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                  <ClayAvatar avatarKey={post.authorAvatarKey} className="h-6 w-6" />
                </div>
                <span className="font-bold text-[var(--text-secondary)]">{post.authorName}</span>
                <span>•</span>
                <span>{formatDate(post.createdAt, i18n.language)}</span>
              </div>
            </Link>
          ))}

          <Pagination
            page={postsQuery.data?.page ?? 1}
            pageSize={postsQuery.data?.pageSize ?? 10}
            totalCount={postsQuery.data?.totalCount ?? 0}
            onPageChange={setPage}
          />
        </div>
      )}

      <Modal
        open={newPostOpen}
        onClose={() => setNewPostOpen(false)}
        title={t('community.newTitle')}
        size="lg"
      >
        <NewCommunityPostForm
          onCancel={() => setNewPostOpen(false)}
          onCreated={(createdId) => {
            setNewPostOpen(false);
            navigate(`/app/community/${createdId}`);
          }}
        />
      </Modal>
    </div>
  );
}

export function CommunityNewPostPage() {
  const { t } = useTranslation('student');
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        to="/app/community"
        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--brand-teal)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
        <span>{t('community.title')}</span>
      </Link>

      <Card padding="lg" className="space-y-5">
        <h1 className="text-2xl font-extrabold text-[var(--text)]">{t('community.newTitle')}</h1>
        <NewCommunityPostForm
          onCreated={(createdId) => navigate(`/app/community/${createdId}`, { replace: true })}
        />
      </Card>
    </div>
  );
}

export function CommunityPostDetailPage() {
  const { postId = '' } = useParams();
  const { t, i18n } = useTranslation('student');
  const { user } = useAuth();
  const qc = useQueryClient();
  const { pushToast } = useToast();

  const [answerText, setAnswerText] = useState('');

  const postQuery = useQuery({
    queryKey: studentKeys.communityPost(postId),
    queryFn: () => studentApi.getCommunityPostDetail(postId),
    enabled: Boolean(postId),
  });

  const answerMutation = useMutation({
    mutationFn: () => studentApi.createCommunityAnswer(postId, answerText),
    onSuccess: () => {
      setAnswerText('');
      void qc.invalidateQueries({ queryKey: studentKeys.communityPost(postId) });
      void qc.invalidateQueries({ queryKey: studentKeys.all });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const bestMutation = useMutation({
    mutationFn: (answerId: string) => studentApi.markBestAnswer(postId, answerId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: studentKeys.communityPost(postId) });
      void qc.invalidateQueries({ queryKey: studentKeys.all });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  if (postQuery.isLoading) return <Skeleton variant="card" />;
  if (postQuery.isError || !postQuery.data) {
    return <ErrorState onRetry={() => void postQuery.refetch()} />;
  }

  const post = postQuery.data;
  const isAuthor = Boolean(user && user.id === post.authorId);
  const sortedAnswers = [...post.answers].sort(
    (a, b) => Number(b.isBestAnswer) - Number(a.isBestAnswer),
  );

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to="/app/community"
        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--brand-teal)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
        <span>{t('community.title')}</span>
      </Link>

      {/* Question Card */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {post.lessonTitle && (
            <Chip variant="ice" size="sm">
              {post.lessonTitle}
            </Chip>
          )}
          <span className="text-xs text-[var(--text-muted)]">
            {formatDate(post.createdAt, i18n.language)}
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text)]">{post.title}</h1>
        <MarkdownContent content={post.content} />

        <div className="flex items-center gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
          <div className="h-7 w-7 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
            <ClayAvatar avatarKey={post.authorAvatarKey} className="h-7 w-7" />
          </div>
          <span className="font-bold text-[var(--text)]">{post.authorName}</span>
        </div>
      </Card>

      {/* Answers */}
      <div className="space-y-3">
        <h2 className="text-base font-extrabold text-[var(--text)]">
          {t('community.answersCount', { count: post.answers.length })}
        </h2>

        {sortedAnswers.map((ans) => (
          <Card
            key={ans.id}
            padding="md"
            className={
              ans.isBestAnswer
                ? 'border-2 border-[var(--success-border)] bg-[var(--success-surface)]/25 space-y-3'
                : 'space-y-3'
            }
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                  <ClayAvatar avatarKey={ans.authorAvatarKey} className="h-7 w-7" />
                </div>
                <span className="text-xs font-extrabold text-[var(--text)]">{ans.authorName}</span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {formatDate(ans.createdAt, i18n.language)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {ans.isBestAnswer && (
                  <Chip variant="success" size="sm">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    <span>{t('community.bestAnswerBadge')}</span>
                  </Chip>
                )}

                {isAuthor && !ans.isBestAnswer && (
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={bestMutation.isPending}
                    onClick={() => bestMutation.mutate(ans.id)}
                  >
                    {t('community.markBestAnswer')}
                  </Button>
                )}
              </div>
            </div>

            <MarkdownContent content={ans.content} />
          </Card>
        ))}
      </div>

      {/* Add Answer Box */}
      <Card padding="md" className="space-y-3">
        <Textarea
          label={t('community.answerBoxLabel')}
          placeholder={t('community.answerPlaceholder')}
          value={answerText}
          onChange={(e) => setAnswerText(e.target.value)}
          rows={3}
        />
        <div className="flex justify-end">
          <Button
            disabled={answerText.trim().length < 3}
            loading={answerMutation.isPending}
            onClick={() => answerMutation.mutate()}
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{t('community.submitAnswer')}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
