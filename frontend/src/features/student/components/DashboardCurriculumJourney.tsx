import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Compass,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Button, ErrorState, Skeleton } from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import { useAllCurriculumUnitsQuery } from '../hooks/useStudentQueries';
import type { LessonListItem, LessonStatus, UnitWithLessons } from '../types';
import { LessonStatusIcon } from './StudentStatusChips';

const PAGE_SIZE = 5;

interface JourneyEntry {
  unit: UnitWithLessons;
  lesson: LessonListItem;
}

function pickDefaultEntry(list: JourneyEntry[], highlightId?: string | null): JourneyEntry | null {
  if (list.length === 0) return null;
  return (
    list.find((e) => e.lesson.id === highlightId && e.lesson.status === 'InProgress') ??
    list.find((e) => e.lesson.status === 'InProgress') ??
    list.find((e) => e.lesson.id === highlightId) ??
    list[0] ??
    null
  );
}

function getCollapsedStripClasses(status: LessonStatus): string {
  if (status === 'Completed') {
    return 'border-[var(--success-border)]/75 bg-[color-mix(in_srgb,var(--success-surface)_55%,var(--surface))] hover:border-[var(--success-border)] hover:bg-[color-mix(in_srgb,var(--success-surface)_82%,var(--surface))]';
  }
  if (status === 'InProgress') {
    return 'border-[var(--butter-border)] bg-[color-mix(in_srgb,var(--butter-surface)_45%,var(--surface))] hover:bg-[color-mix(in_srgb,var(--butter-surface)_72%,var(--surface))]';
  }
  return 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:border-[var(--border-active)] hover:bg-[var(--surface)]';
}

function getStripProgressBarClass(status: LessonStatus): string {
  if (status === 'Completed') return 'bg-[var(--success-ink)]';
  if (status === 'InProgress') return 'bg-[var(--progress-butter)]';
  return 'bg-[var(--border)]';
}

function getExpandedStatusPillClasses(status: LessonStatus): string {
  if (status === 'Completed') {
    return 'bg-[var(--mint-raw)] text-[var(--cascades)]';
  }
  if (status === 'InProgress') {
    return 'bg-[var(--butter-pill)] text-[var(--vantablack)]';
  }
  return 'border border-white/15 bg-white/10 text-[var(--text-muted-on-bezel)]';
}

export function DashboardCurriculumJourney({
  highlightLessonId,
}: {
  highlightLessonId?: string | null;
}) {
  const { t, i18n } = useTranslation('student');
  const navigate = useNavigate();
  const instanceId = useId();
  const isAr = i18n.language.startsWith('ar');

  const { subjects, units, isLoading, isError, refetch } = useAllCurriculumUnitsQuery();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | LessonStatus>('all');
  const [manualSelectedId, setManualSelectedId] = useState<string | null>(null);
  const [manualPage, setManualPage] = useState<number | null>(null);

  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pendingFocusIdRef = useRef<string | null>(null);

  const effectiveSubjectId =
    selectedSubjectId === 'all' || subjects.some((s) => s.id === selectedSubjectId)
      ? selectedSubjectId
      : 'all';
  const hasCustomFilter = effectiveSubjectId !== 'all' || statusFilter !== 'all';

  const entries = useMemo<JourneyEntry[]>(() => {
    const list: JourneyEntry[] = [];
    for (const unit of units) {
      if (effectiveSubjectId !== 'all' && unit.subjectId !== effectiveSubjectId) continue;
      for (const lesson of unit.lessons) {
        if (statusFilter !== 'all' && lesson.status !== statusFilter) continue;
        list.push({ unit, lesson });
      }
    }
    return list;
  }, [units, effectiveSubjectId, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
  const defaultEntry = pickDefaultEntry(entries, hasCustomFilter ? null : highlightLessonId);
  const resolvedActive = entries.find((e) => e.lesson.id === manualSelectedId) ?? defaultEntry;
  const resolvedActiveIdx = resolvedActive
    ? entries.findIndex((e) => e.lesson.id === resolvedActive.lesson.id)
    : -1;
  const derivedPage = resolvedActiveIdx >= 0 ? Math.floor(resolvedActiveIdx / PAGE_SIZE) : 0;
  const currentPage = manualPage !== null ? Math.min(manualPage, totalPages - 1) : derivedPage;

  const pageStart = currentPage * PAGE_SIZE;
  const pageEntries = entries.slice(pageStart, pageStart + PAGE_SIZE);
  const pageEnd = pageStart + pageEntries.length;

  const activeEntry =
    pageEntries.find((e) => e.lesson.id === resolvedActive?.lesson.id) ??
    pageEntries.find((e) => e.lesson.status === 'InProgress') ??
    pageEntries[0] ??
    null;

  const showPagination = !isLoading && !isError && entries.length > PAGE_SIZE;
  const rangeLabel =
    pageStart + 1 === pageEnd
      ? t('dashboard.journeyRangeSingle', { start: pageStart + 1, total: entries.length })
      : t('dashboard.journeyRange', {
          start: pageStart + 1,
          end: pageEnd,
          total: entries.length,
        });

  useEffect(() => {
    const pendingId = pendingFocusIdRef.current;
    if (!pendingId) return;
    pendingFocusIdRef.current = null;
    triggerRefs.current[pendingId]?.focus();
  }, [activeEntry?.lesson.id, currentPage]);

  const handleSubjectChange = (subjectId: string) => {
    pendingFocusIdRef.current = null;
    setSelectedSubjectId(subjectId);
    setManualSelectedId(null);
    setManualPage(null);
  };

  const handleStatusChange = (status: 'all' | LessonStatus) => {
    pendingFocusIdRef.current = null;
    setStatusFilter(status);
    setManualSelectedId(null);
    setManualPage(null);
  };

  const handleResetFilters = () => {
    pendingFocusIdRef.current = null;
    setSelectedSubjectId('all');
    setStatusFilter('all');
    setManualSelectedId(null);
    setManualPage(null);
  };

  const handlePageChange = (nextPage: number) => {
    pendingFocusIdRef.current = null;
    const clamped = Math.max(0, Math.min(totalPages - 1, nextPage));
    const nextSlice = entries.slice(clamped * PAGE_SIZE, clamped * PAGE_SIZE + PAGE_SIZE);
    const nextActive =
      nextSlice.find((e) => e.lesson.status === 'InProgress') ?? nextSlice[0] ?? null;
    setManualPage(clamped);
    setManualSelectedId(nextActive?.lesson.id ?? null);
  };

  const handleTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>, globalIndex: number) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const isRtl = i18n.dir(i18n.resolvedLanguage ?? i18n.language) === 'rtl';
    const delta = e.key === 'ArrowRight' ? (isRtl ? -1 : 1) : isRtl ? 1 : -1;
    const targetIndex = globalIndex + delta;
    if (targetIndex < 0 || targetIndex >= entries.length) return;

    const target = entries[targetIndex];
    if (!target) return;

    e.preventDefault();
    const targetPage = Math.floor(targetIndex / PAGE_SIZE);
    if (targetPage === currentPage) {
      pendingFocusIdRef.current = null;
      setManualSelectedId(target.lesson.id);
      triggerRefs.current[target.lesson.id]?.focus();
      return;
    }

    pendingFocusIdRef.current = target.lesson.id;
    setManualPage(targetPage);
    setManualSelectedId(target.lesson.id);
  };

  return (
    <section className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-bento sm:p-6">
      {/* Header Row: Title + Subtitle + Optional Pagination */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 shrink-0 text-[var(--brand-teal)]" aria-hidden="true" />
            <h2 className="text-base font-extrabold text-[var(--text)] sm:text-lg">
              {t('dashboard.journeyTitle')}
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">{t('dashboard.journeySub')}</p>
        </div>

        {showPagination && (
          <div className="flex items-center gap-2 self-center">
            <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
              {rangeLabel}
            </span>
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                aria-label={t('dashboard.journeyPrevPage')}
                disabled={currentPage === 0}
                onClick={() => handlePageChange(currentPage - 1)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] transition-colors hover:border-[var(--brand-teal)] hover:bg-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={t('dashboard.journeyNextPage')}
                disabled={currentPage >= totalPages - 1}
                onClick={() => handlePageChange(currentPage + 1)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] transition-colors hover:border-[var(--brand-teal)] hover:bg-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Compact Book + Status Filter Bar */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        {subjects.length > 1 ? (
          <div
            role="group"
            aria-label={t('dashboard.journeySubjectFilterLabel')}
            className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1"
          >
            <button
              type="button"
              aria-pressed={effectiveSubjectId === 'all'}
              onClick={() => handleSubjectChange('all')}
              className={cn(
                'cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-colors',
                effectiveSubjectId === 'all'
                  ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
              )}
            >
              {t('dashboard.allSubjects')}
            </button>
            {subjects.map((sub) => (
              <button
                key={sub.id}
                type="button"
                aria-pressed={effectiveSubjectId === sub.id}
                onClick={() => handleSubjectChange(sub.id)}
                className={cn(
                  'cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-colors',
                  effectiveSubjectId === sub.id
                    ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
                )}
              >
                {isAr ? sub.titleAr || sub.title : sub.title}
              </button>
            ))}
          </div>
        ) : subjects.length === 1 ? (
          <span className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--primary)] px-3.5 py-1.5 text-xs font-bold text-[var(--primary-fg)]">
            {isAr ? subjects[0]!.titleAr || subjects[0]!.title : subjects[0]!.title}
          </span>
        ) : null}

        <div
          role="group"
          aria-label={t('dashboard.journeyStatusFilterLabel')}
          className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1"
        >
          {(['all', 'InProgress', 'NotStarted', 'Completed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={statusFilter === status}
              onClick={() => handleStatusChange(status)}
              className={cn(
                'cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors',
                statusFilter === status
                  ? 'bg-[var(--surface-teal)] text-[var(--text-on-bezel)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
              )}
            >
              {t(`curriculum.filters.${status}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Horizontal Expanding Accordion (Desktop) / Vertical Accordion (Mobile & Tablet) */}
      <div className="mt-4">
        {isLoading ? (
          <div className="flex flex-col gap-3 lg:min-h-[268px] lg:flex-row">
            <Skeleton className="h-52 rounded-2xl lg:h-auto lg:flex-[3.4]" />
            <Skeleton className="h-14 rounded-2xl lg:h-auto lg:flex-1" />
            <Skeleton className="h-14 rounded-2xl lg:h-auto lg:flex-1" />
            <Skeleton className="h-14 rounded-2xl lg:h-auto lg:flex-1" />
            <Skeleton className="h-14 rounded-2xl lg:h-auto lg:flex-1" />
          </div>
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-subtle)] px-6 py-10 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--brand-teal)]">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="max-w-md text-xs font-semibold text-[var(--text-secondary)] sm:text-sm">
              {t('dashboard.journeyEmpty')}
            </p>
            {hasCustomFilter && (
              <Button
                variant="outline"
                size="sm"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={handleResetFilters}
              >
                {t('dashboard.journeyResetFilters')}
              </Button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3 lg:min-h-[268px] lg:flex-row">
            {pageEntries.map(({ unit, lesson }, indexInPage) => {
              const globalIndex = pageStart + indexInPage;
              const isExpanded = activeEntry?.lesson.id === lesson.id;
              const lessonTitle = isAr ? lesson.titleAr || lesson.title : lesson.title;
              const unitTitle = isAr ? unit.titleAr || unit.title : unit.title;
              const triggerId = `${instanceId}-trigger-${lesson.id}`;
              const panelId = `${instanceId}-panel-${lesson.id}`;
              const pct = Math.max(0, Math.min(100, lesson.completionPercent));

              return (
                <article
                  key={lesson.id}
                  className={cn(
                    'journey-accordion-item relative flex overflow-hidden rounded-2xl border',
                    isExpanded
                      ? 'border-[var(--bezel-border)] bg-[var(--bezel)] text-[var(--text-on-bezel)] shadow-bezel dark:border-[var(--border-active)] dark:bg-[var(--bezel-console)] lg:min-w-0 lg:flex-[3.4]'
                      : cn(
                          'lg:min-w-[82px] lg:flex-1 xl:min-w-[110px]',
                          getCollapsedStripClasses(lesson.status),
                        ),
                  )}
                >
                  <div
                    className={cn(
                      'flex flex-1 w-full',
                      isExpanded
                        ? 'journey-panel-content flex-col justify-between gap-3 p-4 xl:p-5 lg:min-w-[220px] xl:min-w-[330px]'
                        : 'flex-row items-center gap-3 px-3.5 py-3 lg:flex-col lg:items-stretch lg:justify-between lg:gap-2 lg:p-3.5',
                    )}
                  >
                    {/* Top Row */}
                    {isExpanded ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--ice-halo)]">
                          {t('dashboard.unitPill', { num: unit.unitNumber })}
                        </span>
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                            getExpandedStatusPillClasses(lesson.status),
                          )}
                        >
                          {t(`common.status.${lesson.status}`)}
                        </span>
                        <span className="ms-auto inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted-on-bezel)]">
                          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{t('common.minutes', { count: lesson.estimatedMinutes })}</span>
                        </span>
                      </div>
                    ) : (
                      <div className="flex shrink-0 items-center gap-2 lg:w-full lg:justify-between">
                        <span className="order-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--brand-teal)] lg:order-1">
                          U{unit.unitNumber}
                        </span>
                        <span className="order-1 inline-flex shrink-0 lg:order-2">
                          <LessonStatusIcon status={lesson.status} />
                        </span>
                      </div>
                    )}

                    {/* Persistent Trigger Heading + Controlled Details Panel */}
                    <div
                      className={cn(
                        'min-w-0',
                        isExpanded
                          ? 'flex flex-1 flex-col justify-between gap-3'
                          : 'flex-1 lg:my-auto lg:flex-none lg:py-1',
                      )}
                    >
                      <h3>
                        <button
                          ref={(el) => {
                            triggerRefs.current[lesson.id] = el;
                          }}
                          type="button"
                          id={triggerId}
                          aria-expanded={isExpanded}
                          aria-disabled={isExpanded || undefined}
                          aria-controls={panelId}
                          onClick={isExpanded ? undefined : () => setManualSelectedId(lesson.id)}
                          onKeyDown={(e) => handleTriggerKeyDown(e, globalIndex)}
                          className={cn(
                            'w-full rounded-md text-start font-extrabold leading-snug',
                            isExpanded
                              ? 'cursor-default text-base text-[var(--text-on-bezel)] line-clamp-2 focus-visible:outline-2 focus-visible:outline-[var(--ice-halo)] focus-visible:outline-offset-2 sm:text-lg'
                              : "cursor-pointer truncate text-xs text-[var(--text)] after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-2 lg:whitespace-normal lg:line-clamp-3",
                          )}
                        >
                          {lessonTitle}
                        </button>
                      </h3>

                      {isExpanded ? (
                        <div id={panelId} className="flex flex-1 flex-col justify-between gap-3">
                          <div className="space-y-2.5">
                            <p className="truncate text-start text-xs text-[var(--text-muted-on-bezel)]">
                              {unitTitle}
                            </p>

                            <div className="flex items-center gap-2.5">
                              <div
                                role="progressbar"
                                aria-label={t('dashboard.lessonProgressPct', { pct })}
                                aria-valuenow={pct}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15"
                              >
                                <div
                                  className={cn(
                                    'h-full rounded-full transition-[width] duration-500 ease-out',
                                    lesson.status === 'Completed'
                                      ? 'bg-[var(--mint-raw)]'
                                      : lesson.status === 'InProgress'
                                        ? 'bg-[var(--butter-pill)]'
                                        : 'bg-white/40',
                                  )}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="shrink-0 font-mono text-xs font-bold text-[var(--text-on-bezel)]">
                                {pct}%
                              </span>
                            </div>

                            {(lesson.hasExercises || lesson.hasQuiz) && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {lesson.hasExercises && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/8 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-on-bezel)]">
                                    <Code2
                                      className="h-3 w-3 shrink-0 text-[var(--ice-halo)]"
                                      aria-hidden="true"
                                    />
                                    <span>
                                      {t('dashboard.exercisesCount', {
                                        done: lesson.solvedExerciseCount,
                                        total: lesson.exerciseCount,
                                      })}
                                    </span>
                                  </span>
                                )}
                                {lesson.hasQuiz && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/8 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-on-bezel)]">
                                    <HelpCircle
                                      className="h-3 w-3 shrink-0 text-[var(--butter-pill)]"
                                      aria-hidden="true"
                                    />
                                    <span>{t('dashboard.hasQuizChip')}</span>
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <Button
                              variant="pastel"
                              size="sm"
                              rightIcon={
                                <ArrowRight
                                  className="h-3.5 w-3.5 rtl:rotate-180"
                                  aria-hidden="true"
                                />
                              }
                              onClick={() => navigate(`/app/lessons/${lesson.id}`)}
                            >
                              {lesson.status === 'Completed' ? (
                                <span className="inline-flex items-center gap-1">
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  {t('dashboard.openLesson')}
                                </span>
                              ) : (
                                t('dashboard.openLesson')
                              )}
                            </Button>

                            <Link
                              to="/app/curriculum"
                              className="inline-flex min-h-9 items-center justify-center rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-[var(--text-on-bezel)] transition-colors hover:border-white/40 hover:bg-white/12"
                            >
                              {t('dashboard.viewAllCurriculum')}
                            </Link>
                          </div>
                        </div>
                      ) : (
                        <div id={panelId} hidden />
                      )}
                    </div>

                    {/* Collapsed Strip Bottom / End Meta */}
                    {!isExpanded && (
                      <div className="flex shrink-0 items-center justify-end gap-2 text-[10px] font-semibold text-[var(--text-muted)] lg:w-full lg:justify-between">
                        <span className="hidden items-center gap-1 lg:inline-flex">
                          <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{t('common.minutes', { count: lesson.estimatedMinutes })}</span>
                        </span>
                        <span className="font-mono font-bold text-[var(--text-secondary)]">
                          {pct}%
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Subtle 2px bottom edge progress bar for collapsed strips */}
                  {!isExpanded && (
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[var(--border-subtle)]/45"
                      aria-hidden="true"
                    >
                      <div
                        className={cn(
                          'h-full transition-[width] duration-300',
                          getStripProgressBarClass(lesson.status),
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
