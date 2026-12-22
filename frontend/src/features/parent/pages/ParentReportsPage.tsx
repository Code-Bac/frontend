import { FileBarChart2, Lock, Printer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Button,
  Card,
  Chip,
  ClayAvatar,
  EmptyState,
  ErrorState,
  ProgressBar,
  Skeleton,
  Table,
  type TableColumn,
} from '../../../components/ui';
import { buttonClasses } from '../../../components/ui/buttonStyles';
import { cn } from '../../../lib/utils/cn';
import { formatDate, pickLocalized } from '../../../lib/utils/format';
import { BadgeChip } from '../../student/components/StudentStatusChips';
import { pctChipVariant, scorePct } from '../components/ParentPerformanceCharts';
import { useParentStudentDashboardQuery, useParentStudentsQuery } from '../hooks/useParentQueries';
import type { ParentAssessmentScoreItem, ParentUnitProgressItem } from '../types';

export function ParentReportsPage() {
  const { t, i18n } = useTranslation('parent');
  const [searchParams, setSearchParams] = useSearchParams();

  const studentsQuery = useParentStudentsQuery();
  const students = studentsQuery.data ?? [];
  const urlStudentId = searchParams.get('student');
  const activeStudentId =
    (urlStudentId && students.some((s) => s.studentId === urlStudentId) ? urlStudentId : null) ??
    students[0]?.studentId;

  const dashboardQuery = useParentStudentDashboardQuery(activeStudentId);
  const d = dashboardQuery.data;

  const selectStudent = (studentId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('student', studentId);
    setSearchParams(next, { replace: true });
  };

  if (studentsQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton variant="card" className="h-48" />
      </div>
    );
  }

  if (studentsQuery.isError) {
    return <ErrorState onRetry={() => void studentsQuery.refetch()} />;
  }

  const unitColumns: TableColumn<ParentUnitProgressItem>[] = [
    {
      key: 'unit',
      header: t('reports.unitsSection'),
      isPrimaryMobile: true,
      render: (row) => (
        <span className="font-bold text-[var(--text)]">
          {pickLocalized(row.unitTitle, row.unitTitleAr, i18n.language)}
        </span>
      ),
    },
    {
      key: 'lessons',
      header: t('dashboard.kpis.lessons'),
      render: (row) => (
        <span className="text-xs tabular-nums text-[var(--text-secondary)]">
          {t('dashboard.lessonsProgress', {
            completed: row.completedLessons,
            total: row.totalLessons,
          })}
        </span>
      ),
    },
    {
      key: 'progress',
      header: t('dashboard.kpis.completion'),
      render: (row) => (
        <div className="flex items-center gap-2 min-w-[140px]">
          <ProgressBar
            value={row.completionPercent}
            tone={row.completionPercent >= 75 ? 'teal' : 'butter'}
            label={pickLocalized(row.unitTitle, row.unitTitleAr, i18n.language)}
          />
          <span className="font-mono text-xs font-bold shrink-0" dir="ltr">
            {row.completionPercent}%
          </span>
        </div>
      ),
    },
  ];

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
      key: 'counted',
      header: t('dashboard.assessmentCols.counted'),
      render: (row) => {
        const pct = scorePct(row.countedScore, row.maxScore);
        return (
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-xs font-bold" dir="ltr">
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

  const generatedAt = formatDate(new Date().toISOString(), i18n.language);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileBarChart2 className="h-6 w-6 text-[var(--brand-teal)]" aria-hidden="true" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
              {t('reports.title')}
            </h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">{t('reports.subtitle')}</p>
        </div>

        <Button
          leftIcon={<Printer className="h-4 w-4" aria-hidden="true" />}
          onClick={() => window.print()}
          disabled={!d}
        >
          {t('reports.printBtn')}
        </Button>
      </div>

      {students.length === 0 ? (
        <EmptyState
          title={t('dashboard.noStudentsTitle')}
          description={t('dashboard.noStudentsDesc')}
          action={
            <Link to="/parent?link=1" className={buttonClasses({ variant: 'primary' })}>
              {t('dashboard.linkStudentBtn')}
            </Link>
          }
        />
      ) : (
        <>
          {students.length > 1 && (
            <div className="flex flex-wrap gap-2 print:hidden">
              {students.map((st) => {
                const active = st.studentId === activeStudentId;
                return (
                  <button
                    key={st.studentId}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectStudent(st.studentId)}
                    className={cn(
                      'rounded-full border px-4 py-1.5 text-xs font-extrabold transition-colors cursor-pointer',
                      active
                        ? 'border-[var(--brand-teal)] bg-[var(--bezel)] text-[var(--text-on-bezel)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--brand-teal)]',
                    )}
                  >
                    {st.fullName}
                  </button>
                );
              })}
            </div>
          )}

          {dashboardQuery.isLoading ? (
            <div className="space-y-4">
              <Skeleton variant="card" className="h-32" />
              <Skeleton variant="card" className="h-56" />
            </div>
          ) : dashboardQuery.isError || !d ? (
            <ErrorState onRetry={() => void dashboardQuery.refetch()} />
          ) : (
            <div className="space-y-6">
              {/* Printable Report Header */}
              <Card padding="lg" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                  <div className="flex items-center gap-3">
                    <span className="h-12 w-12 overflow-hidden rounded-full bg-[var(--ice-halo-surface)] shrink-0">
                      <ClayAvatar
                        avatarKey={d.student.avatarKey || 'youssef'}
                        className="h-12 w-12"
                      />
                    </span>
                    <div>
                      <h2 className="text-xl font-extrabold text-[var(--text)]">
                        {d.student.fullName}
                      </h2>
                      <p className="text-xs text-[var(--text-muted)] tabular-nums">
                        {d.weeklySummary
                          ? t('reports.periodLabel', {
                              start: formatDate(d.weeklySummary.periodStart, i18n.language),
                              end: formatDate(d.weeklySummary.periodEnd, i18n.language),
                            })
                          : t('reports.generatedOn', { date: generatedAt })}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <BadgeChip level={d.badgeLevel} />
                    <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                      {t('reports.generatedOn', { date: generatedAt })}
                    </span>
                  </div>
                </div>

                {/* Week-over-Week Bento */}
                {d.weeklySummary && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-extrabold text-[var(--text)]">
                      {t('reports.comparisonTitle')}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 space-y-1">
                        <div className="text-xs font-bold text-[var(--text-muted)]">
                          {t('reports.lessonsCompleted')}
                        </div>
                        <div
                          className="text-2xl font-extrabold font-mono text-[var(--text)]"
                          dir="ltr"
                        >
                          {d.weeklySummary.thisWeekLessons}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                          {t('reports.prevWeek')}: {d.weeklySummary.prevWeekLessons}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 space-y-1">
                        <div className="text-xs font-bold text-[var(--text-muted)]">
                          {t('reports.pointsEarned')}
                        </div>
                        <div
                          className="text-2xl font-extrabold font-mono text-[var(--text)]"
                          dir="ltr"
                        >
                          +{d.weeklySummary.thisWeekPoints}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                          {t('reports.prevWeek')}: +{d.weeklySummary.prevWeekPoints}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 space-y-1">
                        <div className="text-xs font-bold text-[var(--text-muted)]">
                          {t('reports.assessmentsTaken')}
                        </div>
                        <div
                          className="text-2xl font-extrabold font-mono text-[var(--text)]"
                          dir="ltr"
                        >
                          {d.weeklySummary.thisWeekAssessments}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                          {t('dashboard.streakDays', { count: d.streak.current })}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 space-y-1">
                        <div className="text-xs font-bold text-[var(--text-muted)]">
                          {t('reports.avgScore')}
                        </div>
                        <div
                          className="text-2xl font-extrabold font-mono text-[var(--text)]"
                          dir="ltr"
                        >
                          {d.weeklySummary.avgScorePercent !== null
                            ? `${d.weeklySummary.avgScorePercent}%`
                            : '—'}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                          {t('dashboard.kpis.completion')}: {d.overallCompletionPercent}%
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </Card>

              <Table
                columns={unitColumns}
                data={d.units}
                keyExtractor={(row) => row.unitId}
                caption={t('reports.unitsSection')}
                emptyTitle={t('reports.unitsEmpty')}
                emptyDescription=""
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7">
                  <Table
                    columns={assessmentColumns}
                    data={d.assessmentsHistory}
                    keyExtractor={(row) => row.id}
                    caption={t('reports.assessmentsSection')}
                    emptyTitle={t('dashboard.assessmentsEmpty')}
                    emptyDescription=""
                  />
                </div>

                <Card padding="lg" className="lg:col-span-5 space-y-4">
                  <h3 className="text-base font-extrabold text-[var(--text)]">
                    {t('reports.weakTopicsSection')}
                  </h3>
                  {d.weakTopics.length === 0 ? (
                    <p className="text-xs font-semibold text-[var(--success-ink)]">
                      {t('dashboard.weakTopicsEmpty')}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {d.weakTopics.map((wt) => (
                        <div
                          key={wt.lessonId}
                          className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs"
                        >
                          <span className="font-bold text-[var(--text)] truncate">
                            {pickLocalized(wt.lessonTitle, wt.lessonTitleAr, i18n.language)}
                          </span>
                          <Chip variant="warning" size="sm">
                            {t('dashboard.accuracy', { percent: wt.accuracyPercent })}
                          </Chip>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
                    <h3 className="text-sm font-extrabold text-[var(--text)]">
                      {t('reports.completedLessonsSection')}
                    </h3>
                    {!d.completedLessons || d.completedLessons.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)]">
                        {t('dashboard.activity.completedLessonsEmpty')}
                      </p>
                    ) : (
                      <ul className="space-y-1.5 text-xs">
                        {d.completedLessons.slice(0, 6).map((l) => (
                          <li
                            key={l.lessonId}
                            className="flex items-center justify-between gap-2 text-[var(--text-secondary)]"
                          >
                            <span className="font-semibold truncate">
                              {pickLocalized(l.lessonTitle, l.lessonTitleAr, i18n.language)}
                            </span>
                            <span className="tabular-nums text-[var(--text-muted)] shrink-0">
                              {formatDate(l.completedAt, i18n.language)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </Card>
              </div>

              <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('reports.privacyFooter')}</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
