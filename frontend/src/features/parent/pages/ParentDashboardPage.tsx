import { useRef, useState, type KeyboardEvent } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpenCheck,
  Flame,
  KeyRound,
  Lock,
  Plus,
  Trophy,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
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
  ProgressBar,
  Skeleton,
  Table,
  type TableColumn,
} from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { formatDate } from '../../../lib/utils/format';
import {
  useLinkStudentMutation,
  useParentStudentDashboardQuery,
  useParentStudentsQuery,
} from '../hooks/useParentQueries';
import type { ParentAssessmentScoreItem } from '../types';

function MasteryRingSvg({ percent, ariaLabel }: { percent: number; ariaLabel: string }) {
  const safePercent = Math.min(100, Math.max(0, percent));
  const r = 48;
  const c = 2 * Math.PI * r;
  const dashOffset = c - (safePercent / 100) * c;

  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0" role="img" aria-label={ariaLabel}>
      <title>{ariaLabel}</title>
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--surface-subtle)" strokeWidth="12" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke="var(--brand-teal)"
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={dashOffset}
        transform="rotate(-90 60 60)"
      />
      <text
        x="60"
        y="65"
        textAnchor="middle"
        fontSize="22"
        fontFamily="JetBrains Mono, monospace"
        fontWeight="800"
        fill="var(--text)"
      >
        {safePercent}%
      </text>
    </svg>
  );
}

export function ParentDashboardPage() {
  const { t, i18n } = useTranslation('parent');
  const { pushToast } = useToast();

  const studentsQuery = useParentStudentsQuery();
  const students = studentsQuery.data ?? [];

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const activeStudentId =
    (selectedId && students.some((s) => s.studentId === selectedId) ? selectedId : null) ??
    students[0]?.studentId;

  const dashboardQuery = useParentStudentDashboardQuery(activeStudentId);
  const linkMutation = useLinkStudentMutation();

  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkingCode, setLinkingCode] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);
  const tabListRef = useRef<HTMLDivElement>(null);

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
        setSelectedId(target.studentId);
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
      setSelectedId(added.studentId);
      setLinkingCode('');
      setLinkModalOpen(false);
    } catch (err) {
      setLinkError(getApiErrorMessage(err));
    }
  };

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
      render: (row) => <span className="font-bold text-[var(--text)]">{row.title}</span>,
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
        <span className="font-mono text-xs font-bold text-[var(--text)]">
          {row.score} / {row.maxScore}
        </span>
      ),
    },
    {
      key: 'counted',
      header: t('dashboard.assessmentCols.counted'),
      render: (row) => (
        <span className="font-mono text-xs font-bold text-[var(--brand-teal)]">
          {row.countedScore} / {row.maxScore}
        </span>
      ),
    },
    {
      key: 'date',
      header: t('dashboard.assessmentCols.date'),
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {formatDate(row.submittedAt, i18n.language)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
            {t('dashboard.title')}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('dashboard.subtitle')}</p>
        </div>

        <Button
          variant="secondary"
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={() => {
            setLinkError(null);
            setLinkModalOpen(true);
          }}
        >
          {t('dashboard.linkStudentBtn')}
        </Button>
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
            <Button onClick={() => setLinkModalOpen(true)}>{t('dashboard.linkStudentBtn')}</Button>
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
                  onClick={() => setSelectedId(st.studentId)}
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
                        'text-[11px] font-mono',
                        selected ? 'text-[var(--ice-halo)]' : 'text-[var(--text-muted)]',
                      )}
                    >
                      {st.overallCompletionPercent}% ·{' '}
                      {t('dashboard.pointsShort', { count: st.totalPoints })}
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
          ) : dashboardQuery.isError || !dashboardQuery.data ? (
            <ErrorState onRetry={() => void dashboardQuery.refetch()} />
          ) : (
            (() => {
              const d = dashboardQuery.data;
              const kpis = [
                {
                  label: t('dashboard.kpis.completion'),
                  value: `${d.overallCompletionPercent}%`,
                  icon: Award,
                  accent: 'bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]',
                },
                {
                  label: t('dashboard.kpis.lessons'),
                  value: `${d.completedLessonsCount}/${d.totalLessonsCount}`,
                  icon: BookOpenCheck,
                  accent: 'bg-[var(--lavender-surface)] text-[var(--lavender-ink)]',
                },
                {
                  label: t('dashboard.kpis.streak'),
                  value: t('dashboard.streakDays', { count: d.streak.current }),
                  sub: t('dashboard.longestStreak', { count: d.streak.longest }),
                  icon: Flame,
                  accent: 'bg-[var(--butter-surface)] text-[var(--butter-ink)]',
                },
                {
                  label: t('dashboard.kpis.points'),
                  value: d.totalPoints,
                  sub: d.badgeLevel,
                  icon: Trophy,
                  accent: 'bg-[var(--surface-teal)] text-[var(--text-on-bezel)]',
                },
              ];

              return (
                <div className="space-y-6">
                  {/* KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {kpis.map((kpi) => {
                      const Icon = kpi.icon;
                      return (
                        <Card key={kpi.label} padding="md">
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1.5 min-w-0">
                              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                {kpi.label}
                              </span>
                              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[var(--text)]">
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

                  {/* Mastery Ring + Unit Progress */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                    <Card
                      padding="lg"
                      className="xl:col-span-4 flex flex-col items-center justify-center gap-4 text-center"
                    >
                      <MasteryRingSvg
                        percent={d.overallCompletionPercent}
                        ariaLabel={t('dashboard.masteryRingLabel', {
                          percent: d.overallCompletionPercent,
                        })}
                      />
                      <div className="space-y-1">
                        <h2 className="text-lg font-extrabold text-[var(--text)]">
                          {d.student.fullName}
                        </h2>
                        <p className="text-xs font-mono text-[var(--text-muted)]">
                          {t('dashboard.lessonsProgress', {
                            completed: d.completedLessonsCount,
                            total: d.totalLessonsCount,
                          })}
                        </p>
                      </div>
                    </Card>

                    <Card padding="lg" className="xl:col-span-8 space-y-4">
                      <h2 className="text-lg font-extrabold text-[var(--text)]">
                        {t('dashboard.masteryTitle')}
                      </h2>
                      <div className="space-y-3.5">
                        {d.units.map((unit) => (
                          <div key={unit.unitId} className="space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-[var(--text)]">{unit.unitTitle}</span>
                              <span className="font-mono text-[var(--text-muted)]">
                                {t('dashboard.lessonsProgress', {
                                  completed: unit.completedLessons,
                                  total: unit.totalLessons,
                                })}{' '}
                                · {unit.completionPercent}%
                              </span>
                            </div>
                            <ProgressBar
                              value={unit.completionPercent}
                              tone={unit.completionPercent >= 75 ? 'teal' : 'butter'}
                              label={unit.unitTitle}
                            />
                          </div>
                        ))}
                      </div>
                    </Card>
                  </div>

                  {/* Assessments + Weak Topics */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-8 space-y-3">
                      <h2 className="text-lg font-extrabold text-[var(--text)]">
                        {t('dashboard.assessmentsTitle')}
                      </h2>
                      <Table
                        columns={assessmentColumns}
                        data={d.assessmentsHistory}
                        keyExtractor={(row) => row.id}
                        caption={t('dashboard.assessmentsTitle')}
                        emptyTitle={t('dashboard.assessmentsEmpty')}
                        emptyDescription=""
                      />
                    </div>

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
                        <p className="text-sm text-[var(--text-secondary)]">
                          {t('dashboard.weakTopicsEmpty')}
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {d.weakTopics.map((wt) => (
                            <div
                              key={wt.lessonId}
                              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5 space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[var(--text)] truncate">
                                  {wt.lessonTitle}
                                </span>
                                <Chip variant="warning" size="sm">
                                  {t('dashboard.accuracy', { percent: wt.accuracyPercent })}
                                </Chip>
                              </div>
                              <p className="text-[11px] text-[var(--text-muted)] truncate">
                                {wt.unitTitle}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </Card>
                  </div>
                </div>
              );
            })()
          )}
        </>
      )}

      {/* Link Additional Student Modal */}
      <Modal
        open={linkModalOpen}
        onClose={() => setLinkModalOpen(false)}
        title={t('linkModal.title')}
        size="sm"
      >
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
            <Button type="button" variant="ghost" onClick={() => setLinkModalOpen(false)}>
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
