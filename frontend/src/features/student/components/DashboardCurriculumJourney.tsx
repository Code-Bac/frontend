import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  HelpCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Chip, ErrorState, Skeleton } from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import { useAllCurriculumUnitsQuery } from '../hooks/useStudentQueries';
import type { LessonListItem, LessonStatus, UnitWithLessons } from '../types';
import { LessonStatusChip, LessonStatusIcon } from './StudentStatusChips';

interface JourneyEntry {
  unit: UnitWithLessons;
  lesson: LessonListItem;
}

export function DashboardCurriculumJourney({
  highlightLessonId,
}: {
  highlightLessonId?: string | null;
}) {
  const { t, i18n } = useTranslation('student');
  const navigate = useNavigate();
  const isAr = i18n.language.startsWith('ar');

  const { subjects, units, isLoading, isError, refetch } = useAllCurriculumUnitsQuery();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | LessonStatus>('all');
  const [manualSelectedId, setManualSelectedId] = useState<string | null>(null);

  const entries: JourneyEntry[] = [];
  for (const unit of units) {
    if (selectedSubjectId !== 'all' && unit.subjectId !== selectedSubjectId) continue;
    for (const lesson of unit.lessons) {
      if (statusFilter !== 'all' && lesson.status !== statusFilter) continue;
      entries.push({ unit, lesson });
    }
  }

  const activeEntry =
    entries.find((e) => e.lesson.id === manualSelectedId) ??
    entries.find((e) => e.lesson.id === highlightLessonId) ??
    entries.find((e) => e.lesson.status === 'InProgress') ??
    entries[0] ??
    null;

  return (
    <section className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-bento sm:p-6">
      {/* Header + Subject & Status Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
            <h2 className="text-base font-extrabold text-[var(--text)] sm:text-lg">
              {t('dashboard.journeyTitle')}
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">{t('dashboard.journeySub')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Subject Filter Pills */}
          <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1">
            <button
              type="button"
              onClick={() => setSelectedSubjectId('all')}
              className={cn(
                'cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-colors',
                selectedSubjectId === 'all'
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
                onClick={() => setSelectedSubjectId(sub.id)}
                className={cn(
                  'cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-colors',
                  selectedSubjectId === sub.id
                    ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
                )}
              >
                {isAr ? sub.titleAr || sub.title : sub.title}
              </button>
            ))}
          </div>

          {/* Status Filter Pills */}
          <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1">
            {(['all', 'InProgress', 'NotStarted', 'Completed'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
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
      </div>

      {/* Horizontal Connected Lesson Journey Strip */}
      <div className="mt-5">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
          </div>
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : entries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-subtle)] p-6 text-center text-xs font-semibold text-[var(--text-secondary)]">
            {t('dashboard.journeyEmpty')}
          </div>
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {entries.map(({ unit, lesson }) => {
              const selected = activeEntry?.lesson.id === lesson.id;
              const title = isAr ? lesson.titleAr || lesson.title : lesson.title;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setManualSelectedId(lesson.id)}
                  aria-pressed={selected}
                  className={cn(
                    'journey-node min-w-[215px] max-w-[235px] shrink-0 cursor-pointer rounded-2xl border p-3.5 text-start flex flex-col justify-between gap-2.5',
                    selected
                      ? 'border-[var(--brand-teal)] bg-[var(--ice-halo-surface)] shadow-bento'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:border-[var(--border-active)] hover:bg-[var(--surface)]',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--brand-teal)] border border-[var(--border-subtle)]">
                      U{unit.unitNumber}
                    </span>
                    <LessonStatusIcon status={lesson.status} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="line-clamp-2 text-xs font-extrabold leading-snug text-[var(--text)]">
                      {title}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {t('common.minutes', { count: lesson.estimatedMinutes })}
                    </span>
                    <span className="font-mono font-bold text-[var(--text-secondary)]">
                      {lesson.completionPercent}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Lesson Inspector Dock */}
      {activeEntry && (
        <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 sm:flex-row sm:items-center">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Chip variant="ice" size="sm" mono>
                {t('dashboard.unitPill', { num: activeEntry.unit.unitNumber })}
              </Chip>
              <LessonStatusChip status={activeEntry.lesson.status} />
              <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                {t('dashboard.inspectorSelected')}
              </span>
            </div>

            <h3 className="truncate text-sm font-extrabold text-[var(--text)] sm:text-base">
              {isAr
                ? activeEntry.lesson.titleAr || activeEntry.lesson.title
                : activeEntry.lesson.title}
            </h3>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5 text-[var(--brand-teal)]" aria-hidden="true" />
                {isAr ? activeEntry.unit.titleAr || activeEntry.unit.title : activeEntry.unit.title}
              </span>
              {activeEntry.lesson.hasExercises && (
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Code2 className="h-3.5 w-3.5 text-[var(--brand-teal)]" aria-hidden="true" />
                  {t('dashboard.exercisesCount', {
                    done: activeEntry.lesson.solvedExerciseCount,
                    total: activeEntry.lesson.exerciseCount,
                  })}
                </span>
              )}
              {activeEntry.lesson.hasQuiz && (
                <span className="inline-flex items-center gap-1 font-semibold">
                  <HelpCircle className="h-3.5 w-3.5 text-[var(--brand-teal)]" aria-hidden="true" />
                  {t('dashboard.hasQuizChip')}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              to="/app/curriculum"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-bold text-[var(--text)] hover:border-[var(--brand-teal)] transition-colors"
            >
              <span>{t('dashboard.viewAllCurriculum')}</span>
            </Link>
            <Button
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />}
              onClick={() => navigate(`/app/lessons/${activeEntry.lesson.id}`)}
            >
              {activeEntry.lesson.status === 'Completed' ? (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('dashboard.openLesson')}
                </span>
              ) : (
                t('dashboard.openLesson')
              )}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
