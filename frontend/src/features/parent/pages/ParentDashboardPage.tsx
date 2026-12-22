import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpenCheck,
  CheckCircle2,
  Code2,
  FileBarChart2,
  Flame,
  KeyRound,
  Lock,
  Plus,
  TrendingUp,
  Trophy,
  UserMinus,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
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
  Modal,
  ProgressBar,
  Skeleton,
  Table,
  type ChipVariant,
  type TableColumn,
} from '../../../components/ui';
import { buttonClasses } from '../../../components/ui/buttonStyles';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { formatDate, formatDateTime, pickLocalized } from '../../../lib/utils/format';
import { BadgeChip } from '../../student/components/StudentStatusChips';
import {
  MasteryRingSvg,
  pctChipVariant,
  scorePct,
  ScoreTrendSvg,
} from '../components/ParentPerformanceCharts';
import {
  useLinkStudentMutation,
  useParentStudentDashboardQuery,
  useParentStudentsQuery,
  useUnlinkStudentMutation,
} from '../hooks/useParentQueries';
import type { LinkedStudentSummary, ParentAssessmentScoreItem } from '../types';

const HEALTH_META = {
  excellent: {
    icon: CheckCircle2,
    box: 'border-[var(--success-border)] bg-[var(--success-surface)] text-[var(--success-ink)]',
  },
  steady: {
    icon: TrendingUp,
    box: 'border-[var(--border)] bg-[var(--butter-surface)] text-[var(--butter-ink)]',
  },
  needsFocus: {
    icon: AlertTriangle,
    box: 'border-[var(--warning-border)] bg-[var(--warning-surface)] text-[var(--warning-ink)]',
  },
} as const;

export function ParentDashboardPage() {
  const { t, i18n } = useTranslation('parent');
  const { t: tStudent } = useTranslation('student');
  const { pushToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const studentsQuery = useParentStudentsQuery();
  const students = studentsQuery.data ?? [];

  const urlStudentId = searchParams.get('student');
  const urlOpenLink = searchParams.get('link') === '1';

  const activeStudentId =
    (urlStudentId && students.some((s) => s.studentId === urlStudentId) ? urlStudentId : null) ??
    students[0]?.studentId;

  const dashboardQuery = useParentStudentDashboardQuery(activeStudentId);
  const linkMutation = useLinkStudentMutation();
  const unlinkMutation = useUnlinkStudentMutation();

  const [manualLinkModalOpen, setManualLinkModalOpen] = useState(false);
  const linkModalOpen = manualLinkModalOpen || urlOpenLink;

  const [unlinkTarget, setUnlinkTarget] = useState<LinkedStudentSummary | null>(null);
  const [linkingCode, setLinkingCode] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);
  const [subjectFilter, setSubjectFilter] = useState<string>('ALL');
  const [assessmentFilter, setAssessmentFilter] = useState<'all' | 'quiz' | 'mockExam'>('all');
  const tabListRef = useRef<HTMLDivElement>(null);

  const handleConfirmUnlink = async () => {
    if (!unlinkTarget) return;
    try {
      await unlinkMutation.mutateAsync(unlinkTarget.studentId);
      pushToast({
        tone: 'success',
        title: t('dashboard.unlinkedToast', { name: unlinkTarget.fullName }),
      });
      setUnlinkTarget(null);
      const next = new URLSearchParams(searchParams);
      if (next.get('student') === unlinkTarget.studentId) {
        next.delete('student');
        setSearchParams(next, { replace: true });
      }
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const selectStudent = (studentId: string) => {
    setSubjectFilter('ALL');
    setAssessmentFilter('all');
    const next = new URLSearchParams(searchParams);
    next.set('student', studentId);
    setSearchParams(next, { replace: true });
  };

  const closeLinkModal = () => {
    setManualLinkModalOpen(false);
    if (searchParams.has('link')) {
      const next = new URLSearchParams(searchParams);
      next.delete('link');
      setSearchParams(next, { replace: true });
    }
  };

  const handleStudentTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (students.length <= 1) return;
    const isRtl =
      typeof document !== 'undefined' && document.documentElement.getAttribute('dir') === 'rtl';
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    let targetIndex: number | null = null;
    if (e.key === nextKey) targetIndex = (idx + 1) % students.length;
    else if (e.key === prevKey) targetIndex = (idx - 1 + students.length) % students.length;
    else if (e.key === 'Home') targetIndex = 0;
    else if (e.key === 'End') targetIndex = students.length - 1;

    if (targetIndex !== null) {
      e.preventDefault();
      const target = students[targetIndex];
      if (target) {
        selectStudent(target.studentId);
        tabListRef.current
          ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
          [targetIndex]?.focus();
      }
    }
  };

  const handleLinkStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkingCode.trim()) return;
    setLinkError(null);
    try {
      const added = await linkMutation.mutateAsync(linkingCode.trim());
      pushToast({
        tone: 'success',
        title: t('linkModal.linkedToast', { name: added.fullName }),
      });
      setLinkingCode('');
      setManualLinkModalOpen(false);
      setSubjectFilter('ALL');
      setAssessmentFilter('all');
      const next = new URLSearchParams(searchParams);
      next.delete('link');
      next.set('student', added.studentId);
      setSearchParams(next, { replace: true });
    } catch (err) {
      setLinkError(getApiErrorMessage(err));
    }
  };

  const d = dashboardQuery.data;

  const derived = useMemo(() => {
    if (!d) return null;
    const quizzes = d.assessmentsHistory.filter((a) => a.kind === 'quiz');
    const mocks = d.assessmentsHistory.filter((a) => a.kind === 'mockExam');
    const avgOf = (list: ParentAssessmentScoreItem[]) =>
      list.length > 0
        ? Math.round(
            list.reduce((sum, item) => sum + scorePct(item.countedScore, item.maxScore), 0) /
              list.length,
          )
        : null;

    const quizAvg = avgOf(quizzes);
    const mockAvg = avgOf(mocks);

    const health: 'excellent' | 'steady' | 'needsFocus' =
      d.overallCompletionPercent >= 70 && d.weakTopics.length <= 1
        ? 'excellent'
        : d.weakTopics.length >= 2 || d.overallCompletionPercent < 40
          ? 'needsFocus'
          : 'steady';

    const subjectMap = new Map<string, string>();
    d.units.forEach((u) => {
      if (!subjectMap.has(u.subjectTitle)) {
        subjectMap.set(
          u.subjectTitle,
          pickLocalized(u.subjectTitle, u.subjectTitleAr, i18n.language),
        );
      }
    });
    const subjects = Array.from(subjectMap.entries()).map(([key, label]) => ({ key, label }));

    const filteredUnits =
      subjectFilter === 'ALL' ? d.units : d.units.filter((u) => u.subjectTitle === subjectFilter);

    const filteredAssessments =
      assessmentFilter === 'all'
        ? d.assessmentsHistory
        : d.assessmentsHistory.filter((a) => a.kind === assessmentFilter);

    const trendPoints = [...filteredAssessments]
      .slice(0, 8)
      .reverse()
      .map((a) => ({
        id: a.id,
        label: pickLocalized(a.title, a.titleAr, i18n.language),
        pct: scorePct(a.countedScore, a.maxScore),
        kind: a.kind,
      }));

    return {
      quizAvg,
      mockAvg,
      health,
      subjects,
      filteredUnits,
      filteredAssessments,
      trendPoints,
    };
  }, [d, subjectFilter, assessmentFilter, i18n.language]);

  if (studentsQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Skeleton variant="card" />
          <Skeleton variant="card" />
          <Skeleton variant="card" />
          <Skeleton variant="card" />
        </div>
      </div>
    );
  }

  if (studentsQuery.isError) {
    return <ErrorState onRetry={() => void studentsQuery.refetch()} />;
  }

  const assessmentColumns: TableColumn<ParentAssessmentScoreItem>[] = [
    {
      key: 'title',
      header: t('dashboard.assessmentCols.title'),
      isPrimaryMobile: true,
      render: (row) => (
        <span className="font-bold text-[var(--text)]">
          {pickLocalized(row.title, row.titleAr, i18n.language)}
        </span>
      ),
    },
    {
      key: 'kind',
      header: t('dashboard.assessmentCols.kind'),
      render: (row) => (
        <Chip variant={row.kind === 'mockExam' ? 'lavender' : 'ice'} size="sm">
          {t(`dashboard.kinds.${row.kind}`)}
        </Chip>
      ),
    },
    {
      key: 'score',
      header: t('dashboard.assessmentCols.score'),
      render: (row) => (
        <span className="font-mono text-xs font-bold text-[var(--text)]" dir="ltr">
          {row.score} / {row.maxScore}
        </span>
      ),
    },
    {
      key: 'counted',
      header: t('dashboard.assessmentCols.counted'),
      render: (row) => {
        const pct = scorePct(row.countedScore, row.maxScore);
        return (
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-xs font-bold text-[var(--brand-teal)]" dir="ltr">
              {row.countedScore} / {row.maxScore}
            </span>
            <Chip variant={pctChipVariant(pct)} size="sm">
              <span className="font-mono" dir="ltr">
                {pct}%
              </span>
            </Chip>
          </div>
        );
      },
    },
    {
      key: 'date',
      header: t('dashboard.assessmentCols.date'),
      render: (row) => (
        <span className="text-xs tabular-nums text-[var(--text-muted)]">
          {formatDate(row.submittedAt, i18n.language)}
        </span>
      ),
    },
  ];

  const HealthIcon = derived ? HEALTH_META[derived.health].icon : TrendingUp;
  const kpis = d
    ? [
        {
          label: t('dashboard.kpis.completion'),
          value: `${d.overallCompletionPercent}%`,
          numeric: true,
          icon: Award,
          accent: 'bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]',
        },
        {
          label: t('dashboard.kpis.lessons'),
          value: `${d.completedLessonsCount}/${d.totalLessonsCount}`,
          numeric: true,
          icon: BookOpenCheck,
          accent: 'bg-[var(--lavender-surface)] text-[var(--lavender-ink)]',
        },
        {
          label: t('dashboard.kpis.streak'),
          value: t('dashboard.streakDays', { count: d.streak.current }),
          numeric: false,
          sub: t('dashboard.longestStreak', { count: d.streak.longest }),
          icon: Flame,
          accent: 'bg-[var(--butter-surface)] text-[var(--butter-ink)]',
        },
        {
          label: t('dashboard.kpis.points'),
          value: d.totalPoints.toLocaleString('en-US'),
          numeric: true,
          sub: tStudent(`common.badges.${d.badgeLevel}`, d.badgeLevel),
          icon: Trophy,
          accent: 'bg-[var(--surface-teal)] text-[var(--text-on-bezel)]',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
            {t('dashboard.title')}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('dashboard.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeStudentId && (
            <Link
              to={`/parent/reports?student=${encodeURIComponent(activeStudentId)}`}
              className={buttonClasses({ variant: 'outline', size: 'md' })}
            >
              <FileBarChart2 className="h-4 w-4" aria-hidden="true" />
              <span>{t('dashboard.weeklyReportBtn')}</span>
            </Link>
          )}
          <Button
            variant="secondary"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => {
              setLinkError(null);
              setManualLinkModalOpen(true);
            }}
          >
            {t('dashboard.linkStudentBtn')}
          </Button>
        </div>
      </div>

      {/* Read-Only & Privacy Notice Banner (Section 16.3) */}
      <div className="rounded-[24px] border border-[var(--border)] bg-[var(--ice-halo-surface)] px-4 py-3 text-xs sm:text-sm font-semibold text-[var(--ice-halo-ink)] flex items-start gap-2.5">
        <Lock className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{t('dashboard.privacyBanner')}</span>
      </div>

      {students.length === 0 ? (
        <EmptyState
          title={t('dashboard.noStudentsTitle')}
          description={t('dashboard.noStudentsDesc')}
          action={
            <Button onClick={() => setManualLinkModalOpen(true)}>
              {t('dashboard.linkStudentBtn')}
            </Button>
          }
        />
      ) : (
        <>
          {/* Linked Students Switcher */}
          <div
            ref={tabListRef}
            role="tablist"
            aria-label={t('dashboard.selectStudent')}
            className="flex flex-wrap gap-2.5"
          >
            {students.map((st, idx) => {
              const selected = st.studentId === activeStudentId;
              return (
                <button
                  key={st.studentId}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectStudent(st.studentId)}
                  onKeyDown={(e) => handleStudentTabKeyDown(e, idx)}
                  className={cn(
                    'flex items-center gap-3 rounded-full border px-4 py-2 text-start transition-all cursor-pointer',
                    selected
                      ? 'border-[var(--brand-teal)] bg-[var(--bezel)] text-[var(--text-on-bezel)] shadow-bento'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--brand-teal)]',
                  )}
                >
                  <span className="h-8 w-8 overflow-hidden rounded-full bg-[var(--ice-halo-surface)] shrink-0">
                    <ClayAvatar avatarKey={st.avatarKey || 'youssef'} className="h-8 w-8" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold truncate">{st.fullName}</div>
                    <div
                      className={cn(
                        'text-[11px] tabular-nums',
                        selected ? 'text-[var(--ice-halo)]' : 'text-[var(--text-muted)]',
                      )}
                    >
                      <span className="font-mono" dir="ltr">
                        {st.overallCompletionPercent}%
                      </span>{' '}
                      · {t('dashboard.pointsShort', { count: st.totalPoints })}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {dashboardQuery.isLoading ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <Skeleton variant="card" />
                <Skeleton variant="card" />
                <Skeleton variant="card" />
                <Skeleton variant="card" />
              </div>
              <Skeleton variant="card" className="h-56" />
            </div>
          ) : dashboardQuery.isError || !d || !derived ? (
            <ErrorState onRetry={() => void dashboardQuery.refetch()} />
          ) : (
            <div className="space-y-6">
              {/* Zone 1: Executive Student Health Readout */}
              <div
                className={cn(
                  'flex flex-wrap items-center justify-between gap-3 rounded-[24px] border px-4 py-3.5',
                  HEALTH_META[derived.health].box,
                )}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <HealthIcon className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-sm font-extrabold">
                      {t(`dashboard.health.${derived.health}`)}
                    </div>
                    <p className="text-xs opacity-90">
                      {t(`dashboard.health.${derived.health}Desc`)}
                    </p>
                    {d.lastActiveAt && (
                      <p className="text-[11px] font-bold opacity-80 tabular-nums">
                        {t('dashboard.lastActive', {
                          date: formatDateTime(d.lastActiveAt, i18n.language),
                        })}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <BadgeChip level={d.badgeLevel} />
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<UserMinus className="h-3.5 w-3.5" aria-hidden="true" />}
                    onClick={() => setUnlinkTarget(d.student)}
                  >
                    {t('dashboard.unlinkBtn')}
                  </Button>
                </div>
              </div>

              {/* Zone 2: KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {kpis.map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <Card key={kpi.label} padding="md">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1.5 min-w-0">
                          <span className="text-xs font-extrabold text-[var(--text-muted)]">
                            {kpi.label}
                          </span>
                          <div
                            className={cn(
                              'text-2xl sm:text-3xl font-extrabold text-[var(--text)]',
                              kpi.numeric && 'font-mono',
                            )}
                            dir={kpi.numeric ? 'ltr' : undefined}
                          >
                            {kpi.value}
                          </div>
                          {kpi.sub && (
                            <div className="text-xs font-bold text-[var(--text-secondary)]">
                              {kpi.sub}
                            </div>
                          )}
                        </div>
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${kpi.accent}`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                      </div>
                    </Card>
                  );
                })}
              </div>

              {/* Zone 3: Performance Snapshot Ring + Structured Unit Mastery */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <Card
                  padding="lg"
                  className="xl:col-span-4 flex flex-col items-center justify-between gap-5 text-center"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="h-9 w-9 overflow-hidden rounded-full bg-[var(--ice-halo-surface)] shrink-0">
                        <ClayAvatar
                          avatarKey={d.student.avatarKey || 'youssef'}
                          className="h-9 w-9"
                        />
                      </span>
                      <h2 className="text-base font-extrabold text-[var(--text)] truncate">
                        {d.student.fullName}
                      </h2>
                    </div>
                    <BadgeChip level={d.badgeLevel} />
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <MasteryRingSvg
                      percent={d.overallCompletionPercent}
                      ariaLabel={t('dashboard.masteryRingLabel', {
                        percent: d.overallCompletionPercent,
                      })}
                    />
                    <p className="text-xs font-bold text-[var(--text-muted)] tabular-nums">
                      {t('dashboard.lessonsProgress', {
                        completed: d.completedLessonsCount,
                        total: d.totalLessonsCount,
                      })}
                    </p>
                  </div>

                  <div className="grid w-full grid-cols-3 gap-2 border-t border-[var(--border-subtle)] pt-3.5">
                    <div className="rounded-2xl bg-[var(--surface-subtle)] p-2.5">
                      <div className="text-[11px] font-bold text-[var(--text-muted)] truncate">
                        {t('dashboard.performanceSnapshot.quizAvg')}
                      </div>
                      <div
                        className="font-mono text-base font-extrabold text-[var(--text)]"
                        dir="ltr"
                      >
                        {derived.quizAvg !== null
                          ? `${derived.quizAvg}%`
                          : t('dashboard.performanceSnapshot.noScore')}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[var(--surface-subtle)] p-2.5">
                      <div className="text-[11px] font-bold text-[var(--text-muted)] truncate">
                        {t('dashboard.performanceSnapshot.mockAvg')}
                      </div>
                      <div
                        className="font-mono text-base font-extrabold text-[var(--text)]"
                        dir="ltr"
                      >
                        {derived.mockAvg !== null
                          ? `${derived.mockAvg}%`
                          : t('dashboard.performanceSnapshot.noScore')}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[var(--surface-subtle)] p-2.5">
                      <div className="text-[11px] font-bold text-[var(--text-muted)] truncate">
                        {t('dashboard.performanceSnapshot.completedCount')}
                      </div>
                      <div
                        className="font-mono text-base font-extrabold text-[var(--text)]"
                        dir="ltr"
                      >
                        {d.assessmentsHistory.length}
                      </div>
                    </div>
                  </div>
                </Card>

                <Card padding="lg" className="xl:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-extrabold text-[var(--text)]">
                      {t('dashboard.masteryTitle')}
                    </h2>
                    {derived.subjects.length > 1 && (
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          aria-pressed={subjectFilter === 'ALL'}
                          onClick={() => setSubjectFilter('ALL')}
                          className={cn(
                            'rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer',
                            subjectFilter === 'ALL'
                              ? 'bg-[var(--bezel)] text-[var(--text-on-bezel)]'
                              : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
                          )}
                        >
                          {t('dashboard.subjectFilterAll')}
                        </button>
                        {derived.subjects.map((sub) => (
                          <button
                            key={sub.key}
                            type="button"
                            aria-pressed={subjectFilter === sub.key}
                            onClick={() => setSubjectFilter(sub.key)}
                            className={cn(
                              'rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer',
                              subjectFilter === sub.key
                                ? 'bg-[var(--bezel)] text-[var(--text-on-bezel)]'
                                : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
                            )}
                          >
                            {sub.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3.5">
                    {derived.filteredUnits.map((unit) => {
                      const unitLabel = pickLocalized(
                        unit.unitTitle,
                        unit.unitTitleAr,
                        i18n.language,
                      );
                      const unitStatusKey =
                        unit.completionPercent >= 100
                          ? 'completed'
                          : unit.completionPercent > 0
                            ? 'inProgress'
                            : 'notStarted';
                      const statusVariant: ChipVariant =
                        unitStatusKey === 'completed'
                          ? 'success'
                          : unitStatusKey === 'inProgress'
                            ? 'butter'
                            : 'neutral';

                      return (
                        <div
                          key={unit.unitId}
                          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/60 p-3 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <span className="font-bold text-[var(--text)]">{unitLabel}</span>
                              <Chip variant={statusVariant} size="sm">
                                {t(`dashboard.unitStatus.${unitStatusKey}`)}
                              </Chip>
                            </div>
                            <span className="text-[var(--text-muted)] tabular-nums">
                              {t('dashboard.lessonsProgress', {
                                completed: unit.completedLessons,
                                total: unit.totalLessons,
                              })}{' '}
                              ·{' '}
                              <span className="font-mono" dir="ltr">
                                {unit.completionPercent}%
                              </span>
                            </span>
                          </div>
                          <ProgressBar
                            value={unit.completionPercent}
                            tone={unit.completionPercent >= 75 ? 'teal' : 'butter'}
                            label={unitLabel}
                          />
                        </div>
                      );
                    })}
                  </div>
                </Card>
              </div>

              {/* Zone 4: Assessments Performance Bento + Actionable Weak Topics */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <Card padding="lg" className="lg:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-extrabold text-[var(--text)]">
                      {t('dashboard.assessmentsTitle')}
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      {(['all', 'quiz', 'mockExam'] as const).map((kind) => (
                        <button
                          key={kind}
                          type="button"
                          aria-pressed={assessmentFilter === kind}
                          onClick={() => setAssessmentFilter(kind)}
                          className={cn(
                            'rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer',
                            assessmentFilter === kind
                              ? 'bg-[var(--bezel)] text-[var(--text-on-bezel)]'
                              : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
                          )}
                        >
                          {t(`dashboard.assessmentFilter.${kind}`)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {derived.trendPoints.length > 0 && (
                    <ScoreTrendSvg items={derived.trendPoints} title={t('dashboard.trendTitle')} />
                  )}

                  <Table
                    columns={assessmentColumns}
                    data={derived.filteredAssessments}
                    keyExtractor={(row) => row.id}
                    caption={t('dashboard.assessmentsTitle')}
                    emptyTitle={
                      assessmentFilter === 'all'
                        ? t('dashboard.assessmentsEmpty')
                        : t('dashboard.assessmentsFilterEmpty')
                    }
                    emptyDescription=""
                  />
                </Card>

                <Card padding="lg" className="lg:col-span-4 space-y-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle
                      className="h-4 w-4 text-[var(--warning-ink)]"
                      aria-hidden="true"
                    />
                    <h2 className="text-lg font-extrabold text-[var(--text)]">
                      {t('dashboard.weakTopicsTitle')}
                    </h2>
                  </div>

                  {d.weakTopics.length === 0 ? (
                    <div className="rounded-2xl border border-[var(--success-border)] bg-[var(--success-surface)] px-3.5 py-3 text-sm font-semibold text-[var(--success-ink)]">
                      {t('dashboard.weakTopicsEmpty')}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {d.weakTopics.map((wt) => {
                        const lessonLabel = pickLocalized(
                          wt.lessonTitle,
                          wt.lessonTitleAr,
                          i18n.language,
                        );
                        const unitLabel = pickLocalized(
                          wt.unitTitle,
                          wt.unitTitleAr,
                          i18n.language,
                        );
                        const gap = Math.max(1, 75 - wt.accuracyPercent);

                        return (
                          <div
                            key={wt.lessonId}
                            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-3 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-extrabold text-[var(--text)] truncate">
                                {lessonLabel}
                              </span>
                              <Chip variant="warning" size="sm">
                                {t('dashboard.accuracy', { percent: wt.accuracyPercent })}
                              </Chip>
                            </div>
                            <p className="text-[11px] text-[var(--text-muted)] truncate">
                              {unitLabel}
                            </p>
                            <ProgressBar
                              value={wt.accuracyPercent}
                              tone="butter"
                              label={lessonLabel}
                            />
                            <p className="text-[11px] font-semibold text-[var(--warning-ink)]">
                              {t('dashboard.targetHint', { gap })}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Card>
              </div>

              {/* Zone 5: Completed Lessons & Privacy-Safe Exercise Status (Section 5.12 & 16.3) */}
              {(d.completedLessons || d.exerciseProgress) && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <Card padding="lg" className="space-y-4">
                    <div className="flex items-center gap-2">
                      <BookOpenCheck
                        className="h-4 w-4 text-[var(--brand-teal)]"
                        aria-hidden="true"
                      />
                      <h2 className="text-lg font-extrabold text-[var(--text)]">
                        {t('dashboard.activity.completedLessonsTitle')}
                      </h2>
                    </div>

                    {!d.completedLessons || d.completedLessons.length === 0 ? (
                      <p className="text-sm text-[var(--text-muted)]">
                        {t('dashboard.activity.completedLessonsEmpty')}
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {d.completedLessons.map((lesson) => (
                          <div
                            key={lesson.lessonId}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="text-sm font-bold text-[var(--text)] truncate">
                                {pickLocalized(
                                  lesson.lessonTitle,
                                  lesson.lessonTitleAr,
                                  i18n.language,
                                )}
                              </div>
                              <div className="text-[11px] text-[var(--text-muted)] truncate">
                                {pickLocalized(lesson.unitTitle, lesson.unitTitleAr, i18n.language)}
                              </div>
                            </div>
                            <span className="shrink-0 text-[11px] tabular-nums text-[var(--text-muted)]">
                              {formatDate(lesson.completedAt, i18n.language)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>

                  <Card padding="lg" className="space-y-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Code2 className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
                        <h2 className="text-lg font-extrabold text-[var(--text)]">
                          {t('dashboard.activity.exercisesTitle')}
                        </h2>
                      </div>
                      <p className="text-xs text-[var(--text-muted)]">
                        {t('dashboard.activity.exercisesPrivacyHint')}
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      {(d.exerciseProgress ?? []).map((ex) => {
                        const statusVariant: ChipVariant =
                          ex.status === 'Solved'
                            ? 'success'
                            : ex.status === 'Attempted'
                              ? 'butter'
                              : 'neutral';
                        return (
                          <div
                            key={ex.exerciseId}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="text-sm font-bold text-[var(--text)] truncate">
                                {pickLocalized(ex.title, ex.titleAr, i18n.language)}
                              </div>
                              <div className="text-[11px] text-[var(--text-muted)] truncate">
                                {pickLocalized(ex.lessonTitle, ex.lessonTitleAr, i18n.language)}
                              </div>
                            </div>
                            <Chip variant={statusVariant} size="sm">
                              {t(`dashboard.activity.exerciseStatuses.${ex.status}`)}
                            </Chip>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Unlink Student Confirmation Modal */}
      {unlinkTarget && (
        <ConfirmModal
          open={Boolean(unlinkTarget)}
          onClose={() => setUnlinkTarget(null)}
          loading={unlinkMutation.isPending}
          tone="danger"
          title={t('dashboard.unlinkConfirmTitle', { name: unlinkTarget.fullName })}
          description={t('dashboard.unlinkConfirmDesc')}
          confirmLabel={t('dashboard.unlinkBtn')}
          onConfirm={() => void handleConfirmUnlink()}
        />
      )}

      {/* Link Additional Student Modal */}
      <Modal open={linkModalOpen} onClose={closeLinkModal} title={t('linkModal.title')} size="sm">
        <form onSubmit={(e) => void handleLinkStudent(e)} className="space-y-4">
          <p className="text-xs text-[var(--text-muted)]">{t('linkModal.subtitle')}</p>
          <Input
            label={t('linkModal.codeLabel')}
            placeholder={t('linkModal.codePlaceholder')}
            dir="ltr"
            startIcon={<KeyRound className="h-4 w-4" aria-hidden="true" />}
            value={linkingCode}
            error={linkError ?? undefined}
            onChange={(e) => {
              setLinkingCode(e.target.value);
              if (linkError) setLinkError(null);
            }}
            required
          />
          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="ghost" onClick={closeLinkModal}>
              {t('cancel', { ns: 'common' })}
            </Button>
            <Button type="submit" loading={linkMutation.isPending}>
              {t('linkModal.submit')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
