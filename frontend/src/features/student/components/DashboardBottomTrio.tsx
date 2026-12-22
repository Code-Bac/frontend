import { useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  Crown,
  FileCheck2,
  RotateCw,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useToast } from '../../../app/providers/ToastProvider';
import { Card, Chip, ClayAvatar, ErrorState, Skeleton, Switch } from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { studentApi } from '../api/studentApi';
import {
  studentKeys,
  useGlossaryQuery,
  useUpdateProfileMutation,
} from '../hooks/useStudentQueries';
import type { RecommendationItem, WeakTopicItem } from '../types';

export function DashboardBottomTrio({
  weakTopics,
  weakLoading,
  weakError,
  onRetryWeak,
  recommendations,
  recsLoading,
  recsError,
  onRetryRecs,
}: {
  weakTopics: WeakTopicItem[];
  weakLoading: boolean;
  weakError: boolean;
  onRetryWeak: () => void;
  recommendations: RecommendationItem[];
  recsLoading: boolean;
  recsError: boolean;
  onRetryRecs: () => void;
}) {
  const { t, i18n } = useTranslation('student');
  const { pushToast } = useToast();
  const isAr = i18n.language.startsWith('ar');

  const [board, setBoard] = useState<'weekly' | 'allTime'>('weekly');
  const [termIndex, setTermIndex] = useState(0);
  const [termFlipped, setTermFlipped] = useState(false);

  const leaderboardQuery = useQuery({
    queryKey: studentKeys.leaderboard(board),
    queryFn: () => studentApi.getLeaderboard(board),
  });
  const optInMutation = useUpdateProfileMutation();
  const glossaryQuery = useGlossaryQuery(1, 10);

  const terms = glossaryQuery.data?.items ?? [];
  const activeTerm = terms.length > 0 ? terms[termIndex % terms.length] : null;
  const entries = leaderboardQuery.data?.entries ?? [];
  const callerRow = leaderboardQuery.data?.callerRow ?? null;
  const optedIn = Boolean(leaderboardQuery.data?.optedIn);

  const podiumSlots = [
    {
      entry: entries[1],
      rank: 2,
      heightClass: 'h-14',
      toneClass:
        'bg-[var(--lavender-surface)] text-[var(--lavender-ink)] border-[var(--lavender-border)]',
    },
    {
      entry: entries[0],
      rank: 1,
      heightClass: 'h-20',
      toneClass:
        'bg-[var(--butter-surface)] text-[var(--butter-ink)] border-[var(--butter-border)]',
    },
    {
      entry: entries[2],
      rank: 3,
      heightClass: 'h-11',
      toneClass:
        'bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)] border-[var(--border-teal-subtle)]',
    },
  ].filter((slot): slot is typeof slot & { entry: NonNullable<(typeof entries)[number]> } =>
    Boolean(slot.entry),
  );

  const restRows = entries.slice(3, 5);
  if (
    optedIn &&
    callerRow &&
    callerRow.rank > 5 &&
    !restRows.some((r) => r.userId === callerRow.userId)
  ) {
    restRows.push(callerRow);
  }

  const stepTerm = (delta: number) => {
    if (terms.length === 0) return;
    setTermFlipped(false);
    setTermIndex((prev) => (prev + delta + terms.length) % terms.length);
  };

  return (
    <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
      {/* Column 1: Weak Topics & Personalized Recommendations */}
      <Card padding="md" className="lg:col-span-4 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          {/* Weak Topics */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-[var(--danger-ink)]" aria-hidden="true" />
                <h2 className="text-sm font-extrabold text-[var(--text)]">
                  {t('dashboard.weakTopicsTitle')}
                </h2>
              </div>
              <Link
                to="/app/progress"
                className="text-[11px] font-bold text-[var(--brand-teal)] hover:underline"
              >
                {t('dashboard.openProgress')}
              </Link>
            </div>

            {weakLoading ? (
              <Skeleton className="h-20 rounded-2xl" />
            ) : weakError ? (
              <ErrorState onRetry={onRetryWeak} />
            ) : weakTopics.length === 0 ? (
              <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 text-xs text-[var(--text-secondary)]">
                {t('dashboard.weakTopicsEmpty')}
              </p>
            ) : (
              <div className="space-y-2">
                {weakTopics.slice(0, 2).map((topic) => (
                  <Link
                    key={topic.lessonId}
                    to={`/app/lessons/${topic.lessonId}`}
                    className="block rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 transition-colors hover:border-[var(--brand-teal)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="min-w-0 flex-1 truncate text-xs font-extrabold text-[var(--text)]">
                        {topic.lessonTitle}
                      </span>
                      <Chip variant="warning" size="sm" className="shrink-0 whitespace-nowrap">
                        {t('common.accuracy', { pct: topic.accuracyPercent })}
                      </Chip>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                      {topic.unitTitle}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recommendations */}
          <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
              <h2 className="text-sm font-extrabold text-[var(--text)]">
                {t('dashboard.recommendedTitle')}
              </h2>
            </div>

            {recsLoading ? (
              <Skeleton className="h-20 rounded-2xl" />
            ) : recsError ? (
              <ErrorState onRetry={onRetryRecs} />
            ) : recommendations.length === 0 ? (
              <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 text-xs text-[var(--text-secondary)]">
                {t('dashboard.recommendedEmpty')}
              </p>
            ) : (
              <div className="space-y-2">
                {recommendations.slice(0, 2).map((rec) => (
                  <Link
                    key={rec.lessonId}
                    to={`/app/lessons/${rec.lessonId}`}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 transition-colors hover:border-[var(--brand-teal)]"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-extrabold text-[var(--text)]">
                        {rec.lessonTitle}
                      </div>
                      <div className="truncate text-[11px] text-[var(--text-secondary)]">
                        {rec.reason}
                      </div>
                    </div>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 text-[var(--brand-teal)] rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Column 2: Opt-In Mini Podium Leaderboard */}
      <Card padding="md" className="lg:col-span-4 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-[var(--trophy-ink)]" aria-hidden="true" />
              <h2 className="text-sm font-extrabold text-[var(--text)]">
                {t('dashboard.leaderboardTitle')}
              </h2>
            </div>

            <div className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-0.5 text-[11px] font-bold">
              <button
                type="button"
                aria-pressed={board === 'weekly'}
                onClick={() => setBoard('weekly')}
                className={cn(
                  'cursor-pointer rounded-full px-2.5 py-1 transition-colors',
                  board === 'weekly'
                    ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                    : 'text-[var(--text-secondary)]',
                )}
              >
                {t('leaderboard.weekly')}
              </button>
              <button
                type="button"
                aria-pressed={board === 'allTime'}
                onClick={() => setBoard('allTime')}
                className={cn(
                  'cursor-pointer rounded-full px-2.5 py-1 transition-colors',
                  board === 'allTime'
                    ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                    : 'text-[var(--text-secondary)]',
                )}
              >
                {t('leaderboard.allTime')}
              </button>
            </div>
          </div>

          {leaderboardQuery.isLoading ? (
            <Skeleton className="h-44 rounded-2xl" />
          ) : leaderboardQuery.isError ? (
            <ErrorState onRetry={() => void leaderboardQuery.refetch()} />
          ) : (
            <div>
              {/* Top-3 Visual Podium (#2 — #1 — #3) */}
              {podiumSlots.length > 0 && (
                <div className="mb-3 grid grid-cols-3 items-end gap-2 rounded-2xl bg-[var(--surface-subtle)] p-3 text-center">
                  {podiumSlots.map(({ entry, rank, heightClass, toneClass }) => {
                    const shortName = entry.isCurrentUser
                      ? t('leaderboard.youTag')
                      : entry.fullName.split(' ')[0] || entry.fullName;
                    return (
                      <div key={entry.userId} className="flex min-w-0 flex-col items-center">
                        <div className="relative mb-1">
                          {rank === 1 && (
                            <Crown
                              className="mx-auto mb-0.5 h-4 w-4 text-[var(--trophy-ink)]"
                              aria-hidden="true"
                            />
                          )}
                          <div className="h-11 w-11 overflow-hidden rounded-full bg-[var(--surface)] p-0.5 shadow-sm">
                            <ClayAvatar
                              avatarKey={entry.avatarKey || 'youssef'}
                              className="h-10 w-10"
                            />
                          </div>
                        </div>
                        <div className="max-w-full truncate text-[11px] font-extrabold text-[var(--text)]">
                          {shortName}
                        </div>
                        <div className="mb-1.5 font-mono text-[10px] font-semibold text-[var(--text-secondary)]">
                          {entry.totalPoints.toLocaleString('en-US')}
                        </div>
                        <div
                          dir="ltr"
                          className={cn(
                            'flex w-full items-center justify-center rounded-t-xl border font-mono text-xs font-extrabold shadow-inner',
                            heightClass,
                            toneClass,
                          )}
                        >
                          #{rank}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Remaining Rows (#4 - #5) */}
              {restRows.length > 0 && (
                <div className="space-y-1.5">
                  {restRows.map((entry) => (
                    <div
                      key={entry.userId}
                      className={cn(
                        'flex items-center justify-between gap-2 rounded-xl border px-3 py-1.5',
                        entry.isCurrentUser
                          ? 'border-[var(--brand-teal)] bg-[var(--ice-halo-surface)]'
                          : 'border-transparent bg-[var(--surface-subtle)]',
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="h-6 w-6 shrink-0 overflow-hidden rounded-full bg-[var(--surface)]">
                          <ClayAvatar
                            avatarKey={entry.avatarKey || 'youssef'}
                            className="h-6 w-6"
                          />
                        </span>
                        <span className="truncate text-xs font-bold text-[var(--text)]">
                          {entry.fullName}
                          {entry.isCurrentUser ? ` (${t('leaderboard.youTag')})` : ''}
                        </span>
                      </div>
                      <span
                        dir="ltr"
                        className="shrink-0 font-mono text-[10px] font-bold text-[var(--brand-teal)]"
                      >
                        #{entry.rank} • {entry.totalPoints.toLocaleString('en-US')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Rule 9.8 Privacy Opt-in Switch + Full Board Link */}
        {!leaderboardQuery.isError && (
          <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-3">
            <div className="flex items-center justify-between gap-3">
              <Switch
                checked={optedIn}
                disabled={leaderboardQuery.isLoading}
                loading={optInMutation.isPending}
                onCheckedChange={(next) =>
                  optInMutation.mutate(
                    { leaderboardOptIn: next },
                    {
                      onError: (err) =>
                        pushToast({ tone: 'danger', title: getApiErrorMessage(err) }),
                    },
                  )
                }
                label={t('dashboard.leaderboardOptInShort')}
              />
              <Link
                to="/app/leaderboard"
                className="shrink-0 text-[11px] font-extrabold text-[var(--brand-teal)] hover:underline"
              >
                {t('dashboard.leaderboardFull')}
              </Link>
            </div>
            {!optedIn && !leaderboardQuery.isLoading && (
              <p className="text-[11px] text-[var(--text-muted)]">
                {t('dashboard.leaderboardPrivateNote')}
              </p>
            )}
          </div>
        )}
      </Card>

      {/* Column 3: 3D Flip Bilingual Term Card + Assessments Hub */}
      <Card padding="md" className="lg:col-span-4 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpenCheck className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
              <h2 className="text-sm font-extrabold text-[var(--text)]">
                {t('dashboard.termCardTitle')}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/app/glossary"
                className="text-[11px] font-bold text-[var(--brand-teal)] hover:underline"
              >
                {t('dashboard.openFullGlossary')}
              </Link>
              {terms.length > 0 && (
                <div className="flex items-center gap-1">
                  <span className="font-mono text-[10px] font-bold text-[var(--text-muted)] me-1">
                    {t('dashboard.termCounter', {
                      current: (termIndex % terms.length) + 1,
                      total: terms.length,
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepTerm(-1)}
                    aria-label={t('quizTake.previous')}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] hover:border-[var(--brand-teal)]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepTerm(1)}
                    aria-label={t('quizTake.next')}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] hover:border-[var(--brand-teal)]"
                  >
                    <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {glossaryQuery.isLoading ? (
            <Skeleton className="h-40 rounded-2xl" />
          ) : glossaryQuery.isError ? (
            <ErrorState onRetry={() => void glossaryQuery.refetch()} />
          ) : activeTerm ? (
            <button
              type="button"
              onClick={() => setTermFlipped((f) => !f)}
              aria-pressed={termFlipped}
              className="perspective-900 block h-40 w-full cursor-pointer text-start"
            >
              <div className={cn('flip-inner', termFlipped && 'is-flipped')}>
                {/* Front Face */}
                <div
                  aria-hidden={termFlipped}
                  className="flip-face flex flex-col justify-between rounded-2xl border border-[var(--lavender-border)] bg-[var(--lavender-surface)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Chip variant="lavender" size="sm" mono>
                      EN ↔ AR
                    </Chip>
                    <RotateCw
                      className="h-3.5 w-3.5 text-[var(--lavender-ink)]"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <div className="text-base font-extrabold text-[var(--text)]" dir="ltr">
                      {activeTerm.termEn}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-[var(--lavender-ink)]" dir="rtl">
                      {activeTerm.termAr}
                    </div>
                  </div>
                  <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    {t('dashboard.tapToFlip')}
                  </div>
                </div>

                {/* Back Face (Dark Bezel) */}
                <div
                  aria-hidden={!termFlipped}
                  className="flip-face flip-back flex flex-col justify-between rounded-2xl border border-[var(--bezel-border)] bg-[var(--bezel)] p-4 text-[var(--text-on-bezel)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'text-[10px] font-bold tracking-wider text-[var(--butter-pill)]',
                        !isAr && 'font-mono uppercase',
                      )}
                      dir={isAr ? 'rtl' : 'ltr'}
                    >
                      {isAr ? activeTerm.termAr : activeTerm.termEn}
                    </span>
                    <RotateCw
                      className="h-3.5 w-3.5 text-[var(--text-muted-on-bezel)]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="line-clamp-3 text-xs leading-relaxed text-[var(--text-on-bezel)]">
                    {isAr ? activeTerm.definitionAr : activeTerm.definitionEn}
                  </p>
                  <p
                    className={cn(
                      'line-clamp-1 text-[10px] text-[var(--ice-halo)]',
                      isAr && 'font-mono',
                    )}
                    dir={isAr ? 'ltr' : 'rtl'}
                  >
                    {isAr ? activeTerm.termEn : activeTerm.termAr}
                  </p>
                </div>
              </div>
            </button>
          ) : null}
        </div>

        {/* Compact Assessments Hub Links */}
        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--text)]">
            <FileCheck2 className="h-3.5 w-3.5 text-[var(--brand-teal)]" aria-hidden="true" />
            <span>{t('dashboard.assessmentsHub')}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Link
              to="/app/quizzes"
              className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 text-[11px] font-bold text-[var(--text)] hover:border-[var(--brand-teal)]"
            >
              {t('nav.quizzes')}
            </Link>
            <Link
              to="/app/mock-exams"
              className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 text-[11px] font-bold text-[var(--text)] hover:border-[var(--brand-teal)]"
            >
              {t('nav.mockExams')}
            </Link>
            <Link
              to="/app/question-bank"
              className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 text-[11px] font-bold text-[var(--text)] hover:border-[var(--brand-teal)]"
            >
              {t('nav.questionBank')}
            </Link>
          </div>
        </div>
      </Card>
    </section>
  );
}
