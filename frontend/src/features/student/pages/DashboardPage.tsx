import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  Code2,
  Flame,
  Link2,
  Play,
  Trophy,
  Zap,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import {
  Button,
  Chip,
  EmptyState,
  ErrorState,
  ProgressBar,
  Skeleton,
} from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import { copyTextToClipboard } from '../../../lib/utils/format';
import { DashboardBottomTrio } from '../components/DashboardBottomTrio';
import { DashboardCurriculumJourney } from '../components/DashboardCurriculumJourney';
import { BadgeChip } from '../components/StudentStatusChips';
import {
  useAllowedGradeScope,
  useGamificationMeQuery,
  useLinkingCodeQuery,
  useProgressOverviewQuery,
  useRecommendationsQuery,
  useSubjectsQuery,
  useWeakTopicsQuery,
} from '../hooks/useStudentQueries';

export function DashboardPage() {
  const { t, i18n } = useTranslation('student');
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAr = i18n.language.startsWith('ar');

  const progressQuery = useProgressOverviewQuery();
  const subjectsQuery = useSubjectsQuery();
  const weakQuery = useWeakTopicsQuery();
  const recsQuery = useRecommendationsQuery();
  const gamificationQuery = useGamificationMeQuery();
  const linkingCodeQuery = useLinkingCodeQuery();
  const gradeScope = useAllowedGradeScope();

  const [codeCopied, setCodeCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const isLoading = progressQuery.isLoading || gamificationQuery.isLoading;
  const hasCoreError = progressQuery.isError || gamificationQuery.isError;

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <Skeleton variant="card" className="h-72 xl:col-span-7" />
          <div className="grid grid-cols-2 gap-4 xl:col-span-5">
            <Skeleton variant="card" className="h-34" />
            <Skeleton variant="card" className="h-34" />
            <Skeleton variant="card" className="h-34" />
            <Skeleton variant="card" className="h-34" />
          </div>
        </div>
        <Skeleton variant="card" className="h-52" />
      </div>
    );
  }

  if (hasCoreError || !progressQuery.data || !gamificationQuery.data) {
    return (
      <ErrorState
        onRetry={() => {
          void progressQuery.refetch();
          void gamificationQuery.refetch();
        }}
      />
    );
  }

  const overview = progressQuery.data;
  const gamification = gamificationQuery.data;
  const subjects = subjectsQuery.data ?? [];
  const firstLessonId = subjects[0]?.firstLessonId;
  const firstLessonRoute = firstLessonId ? `/app/lessons/${firstLessonId}` : '/app/curriculum';
  const rawRecommendations = recsQuery.data ?? [];
  const recommendations = gradeScope.gradeTier
    ? gradeScope.isReady
      ? rawRecommendations.filter((r) => gradeScope.lessonIds.has(r.lessonId))
      : []
    : rawRecommendations;
  const rawWeakTopics = weakQuery.data ?? [];
  const weakTopics = gradeScope.gradeTier
    ? gradeScope.isReady
      ? rawWeakTopics.filter((w) => gradeScope.lessonIds.has(w.lessonId))
      : []
    : rawWeakTopics;
  const scopedLastOpenedLesson =
    overview.lastOpenedLesson &&
    (!gradeScope.gradeTier ||
      (gradeScope.isReady && gradeScope.lessonIds.has(overview.lastOpenedLesson.lessonId)))
      ? overview.lastOpenedLesson
      : null;
  const firstName = user?.fullName?.split(' ')[0] || user?.fullName || t('dashboard.fallbackName');
  const isNewStudent = !scopedLastOpenedLesson && overview.completedLessonsCount === 0;

  const overallPct = Math.max(0, Math.min(100, overview.overallCompletionPercent));
  const ringCircumference = 188.5; // 2 * PI * 30
  const ringOffset = ringCircumference * (1 - overallPct / 100);

  const assessmentsCount = overview.assessmentsHistory.length;
  const avgAssessmentPct =
    assessmentsCount > 0
      ? Math.round(
          overview.assessmentsHistory.reduce(
            (sum, item) =>
              sum + (item.maxScore > 0 ? (item.countedScore / item.maxScore) * 100 : 0),
            0,
          ) / assessmentsCount,
        )
      : 0;

  const dayLabels = t('dashboard.daysShort', { returnObjects: true }) as string[];
  const streakDaysCount = Math.min(7, Math.max(0, overview.streak.current));
  const parentCode = linkingCodeQuery.data?.code;

  const copyParentCode = async () => {
    if (!parentCode) {
      navigate('/app/profile');
      return;
    }
    const ok = await copyTextToClipboard(parentCode);
    if (!ok) {
      navigate('/app/profile');
      return;
    }
    setCodeCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCodeCopied(false), 1800);
  };

  return (
    <div className="space-y-5">
      {/* ZONE A: 12-Col Hero Focus Bento (7-Col Focus Stage + 5-Col 2x2 Pastel Metric Mosaic) */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-stretch">
        {/* Left 7 Cols: Tactile Focus Stage Card */}
        <div className="relative flex flex-col justify-between gap-5 overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-bento sm:p-6 xl:col-span-7">
          {/* Header Row: Greeting + Parent Linking Code Pill */}
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold text-[var(--brand-teal)]">
                <span className="h-2 w-2 rounded-full bg-[var(--brand-teal)] animate-pulse" />
                <span>{t('dashboard.spotlightBadge')}</span>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text)] sm:text-3xl">
                {t('dashboard.greeting', { name: firstName })}
              </h1>
              <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
                {t('dashboard.subtitle')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void copyParentCode()}
              className="self-start inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-[11px] font-bold text-[var(--brand-teal)] transition-colors hover:border-[var(--brand-teal)] hover:bg-[var(--ice-halo-surface)]"
            >
              {codeCopied ? (
                <Check className="h-3.5 w-3.5 text-[var(--success-ink)]" aria-hidden="true" />
              ) : (
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {codeCopied
                  ? t('common.copied')
                  : parentCode
                    ? `${t('dashboard.parentCodeChip')}: ${parentCode}`
                    : t('dashboard.parentCodeChip')}
              </span>
            </button>
          </div>

          {/* Primary Spotlight: New Student CTA vs Continue Lesson Bezel */}
          {isNewStudent ? (
            <EmptyState
              icon={<Zap className="h-6 w-6" aria-hidden="true" />}
              title={t('dashboard.newStudentTitle')}
              description={t('dashboard.newStudentDesc')}
              action={
                <Button onClick={() => navigate(firstLessonRoute)}>
                  {t('dashboard.startFirstLesson')}
                </Button>
              }
            />
          ) : (
            scopedLastOpenedLesson && (
              <div className="rounded-[24px] border border-[var(--bezel-border)] bg-[var(--bezel)] p-5 text-[var(--text-on-bezel)] shadow-bezel">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1 space-y-2">
                    <Chip variant="ice" size="sm">
                      {t('dashboard.continueTitle')}
                    </Chip>
                    <h2 className="line-clamp-2 text-lg font-extrabold text-[var(--text-on-bezel)] sm:text-xl">
                      {scopedLastOpenedLesson.lessonTitle}
                    </h2>
                    <p className="truncate text-xs text-[var(--text-muted-on-bezel)]">
                      {scopedLastOpenedLesson.subjectTitle} • {scopedLastOpenedLesson.unitTitle}
                    </p>
                  </div>

                  <Button
                    variant="pastel"
                    size="md"
                    className="shrink-0 whitespace-nowrap"
                    leftIcon={<Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />}
                    rightIcon={<ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />}
                    onClick={() => navigate(`/app/lessons/${scopedLastOpenedLesson.lessonId}`)}
                  >
                    {t('dashboard.resume')}
                  </Button>
                </div>

                <div className="mt-4">
                  <ProgressBar
                    value={scopedLastOpenedLesson.completionPercent}
                    tone="butter"
                    size="sm"
                    showValue
                    onBezel
                  />
                </div>
              </div>
            )
          )}

          {/* Bottom Subject Progress Quick Strip */}
          {subjects.length > 0 && (
            <div className={cn('grid grid-cols-1 gap-3', subjects.length > 1 && 'sm:grid-cols-2')}>
              {subjects.slice(0, 2).map((sub) => (
                <Link
                  key={sub.id}
                  to={`/app/curriculum?subject=${sub.id}`}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 transition-colors hover:border-[var(--brand-teal)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-extrabold text-[var(--text)]">
                      {isAr ? sub.titleAr || sub.title : sub.title}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] font-bold text-[var(--brand-teal)]">
                      {sub.completionPercent}%
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                    {t('common.unitOfTotal', {
                      completed: sub.completedLessons,
                      total: sub.totalLessons,
                    })}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface)]">
                    <div
                      className="h-full rounded-full bg-[var(--brand-teal)] transition-all duration-500"
                      style={{ width: `${sub.completionPercent}%` }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right 5 Cols: 2x2 Pastel Metric Mosaic */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-5">
          {/* Tile 1: Ice Halo Mastery Ring */}
          <div className="flex flex-col justify-between rounded-[26px] border border-[var(--border-teal-subtle)] bg-[var(--ice-halo-surface)] p-5 shadow-bento">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--ice-halo-ink)]">
                  {t('dashboard.overallMastery')}
                </span>
                <div className="text-sm font-bold text-[var(--text)]">
                  {t('dashboard.completedLessons')}
                </div>
              </div>
              <BookOpen
                className="h-5 w-5 shrink-0 text-[var(--ice-halo-ink)]"
                aria-hidden="true"
              />
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div className="relative h-16 w-16 shrink-0">
                <svg className="h-16 w-16 -rotate-90" viewBox="0 0 72 72" aria-hidden="true">
                  <circle
                    cx="36"
                    cy="36"
                    r="30"
                    fill="none"
                    stroke="var(--border)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="36"
                    cy="36"
                    r="30"
                    fill="none"
                    stroke="var(--progress-ice)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-extrabold text-[var(--text)]">
                  {overallPct}%
                </span>
              </div>
              <div className="min-w-0">
                <div className="text-base font-extrabold text-[var(--text)]">
                  {t('dashboard.ofTotal', {
                    done: overview.completedLessonsCount,
                    total: overview.totalLessonsCount,
                  })}
                </div>
                <Link
                  to="/app/progress"
                  className="text-[11px] font-bold text-[var(--ice-halo-ink)] hover:underline"
                >
                  {t('dashboard.openProgress')}
                </Link>
              </div>
            </div>
          </div>

          {/* Tile 2: Butter Total Points & Badge Tier */}
          <div className="flex flex-col justify-between rounded-[26px] border border-[var(--butter-border)] bg-[var(--butter-surface)] p-5 shadow-bento">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--butter-ink)]">
                  {t('dashboard.totalPoints')}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-2xl font-extrabold text-[var(--text)]">
                    {gamification.totalPoints.toLocaleString('en-US')}
                  </span>
                  <BadgeChip level={gamification.currentBadge} />
                </div>
              </div>
              <Trophy className="h-5 w-5 shrink-0 text-[var(--trophy-ink)]" aria-hidden="true" />
            </div>

            <div className="mt-3">
              <ProgressBar
                value={gamification.progressToNextPercent}
                tone="lavender"
                size="sm"
                label={
                  gamification.nextBadge
                    ? t('dashboard.nextBadge', {
                        points: gamification.pointsToNext,
                        badge: t(`common.badges.${gamification.nextBadge}`, gamification.nextBadge),
                      })
                    : t('dashboard.maxBadge')
                }
              />
            </div>
          </div>

          {/* Tile 3: Dark Bezel Daily Study Streak + 7-Day Dots */}
          <div className="flex flex-col justify-between rounded-[26px] border border-[var(--bezel-border)] bg-[var(--bezel)] p-5 text-[var(--text-on-bezel)] shadow-bezel">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--butter-pill)]">
                  {t('dashboard.currentStreak')}
                </span>
                <div className="font-mono text-2xl font-extrabold text-[var(--text-on-bezel)]">
                  {overview.streak.current}
                </div>
                <p className="text-[11px] text-[var(--text-muted-on-bezel)]">
                  {t('dashboard.longestStreak', { count: overview.streak.longest })}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-teal)] text-[var(--butter-pill)]">
                <Flame className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-1 pt-1">
              {(Array.isArray(dayLabels) ? dayLabels : ['S', 'S', 'M', 'T', 'W', 'T', 'F']).map(
                (label, idx) => {
                  const active = idx < streakDaysCount;
                  return (
                    <span
                      key={`${label}-${idx}`}
                      className={cn(
                        'inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-[10px] font-bold',
                        active
                          ? 'bg-[var(--butter-pill)] text-[var(--vantablack)]'
                          : 'bg-white/10 text-[var(--text-muted-on-bezel)]',
                      )}
                    >
                      {label}
                    </span>
                  );
                },
              )}
            </div>
          </div>

          {/* Tile 4: Assessments & Code Practice Pulse */}
          <div className="flex flex-col justify-between rounded-[26px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-bento">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {t('dashboard.codeLabTitle')}
                </span>
                <div className="text-lg font-extrabold text-[var(--text)]">
                  {t('dashboard.codeLabSolved', { count: assessmentsCount })}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  {t('dashboard.avgScoreLabel', { pct: avgAssessmentPct })}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--lavender-surface)] text-[var(--lavender-ink)]">
                <Code2 className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 pt-1">
              <Link
                to="/app/question-bank"
                className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-subtle)] px-3 py-1.5 text-[11px] font-bold text-[var(--text)] hover:bg-[var(--ice-halo-surface)] transition-colors"
              >
                <BarChart3 className="h-3 w-3 text-[var(--brand-teal)]" aria-hidden="true" />
                <span>{t('nav.practice')}</span>
              </Link>
              <Link
                to="/app/achievements"
                className="text-[11px] font-extrabold text-[var(--brand-teal)] hover:underline"
              >
                {t('nav.badges')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ZONE B: Interactive Horizontal Expanding Curriculum Journey Accordion */}
      <DashboardCurriculumJourney highlightLessonId={scopedLastOpenedLesson?.lessonId} />

      {/* ZONE C: Weak Topics & Recommendations + Mini Leaderboard + 3D Flip Term Card */}
      <DashboardBottomTrio
        weakTopics={weakTopics}
        weakLoading={weakQuery.isLoading}
        weakError={weakQuery.isError}
        onRetryWeak={() => void weakQuery.refetch()}
        recommendations={recommendations}
        recsLoading={recsQuery.isLoading}
        recsError={recsQuery.isError}
        onRetryRecs={() => void recsQuery.refetch()}
      />
    </div>
  );
}
