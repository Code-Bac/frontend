import { useState } from 'react';
import { ChevronDown, Clock, Code2, FileQuestion } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import {
  Card,
  Chip,
  EmptyState,
  ErrorState,
  ProgressBar,
  Skeleton,
  Tabs,
} from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import { LessonStatusChip, LessonStatusIcon } from '../components/StudentStatusChips';
import { useSubjectsQuery, useSubjectUnitsQuery } from '../hooks/useStudentQueries';
import type { LessonStatus } from '../types';
import { normalizeStudentGrade } from '../utils/gradeScope';

export function CurriculumPage() {
  const { t, i18n } = useTranslation('student');
  const { user } = useAuth();
  const isAr = i18n.language.startsWith('ar');
  const gradeTier = normalizeStudentGrade(user?.grade);

  const [searchParams, setSearchParams] = useSearchParams();
  const subjectsQuery = useSubjectsQuery();
  const subjects = subjectsQuery.data ?? [];

  const paramSubjectId = searchParams.get('subject') ?? '';
  const validParamSubject = subjects.some((s) => s.id === paramSubjectId) ? paramSubjectId : '';
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const validSelectedSubject = subjects.some((s) => s.id === selectedSubjectId)
    ? selectedSubjectId
    : '';
  const activeSubjectId = validSelectedSubject || validParamSubject || subjects[0]?.id || '';
  const unitsQuery = useSubjectUnitsQuery(activeSubjectId);

  const handleSubjectChange = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    const next = new URLSearchParams(searchParams);
    next.set('subject', subjectId);
    setSearchParams(next, { replace: true });
  };

  const [statusFilter, setStatusFilter] = useState<'all' | LessonStatus>('all');
  const [collapsedUnits, setCollapsedUnits] = useState<Record<string, boolean>>({});

  const toggleUnit = (unitId: string) => {
    setCollapsedUnits((prev) => ({ ...prev, [unitId]: !prev[unitId] }));
  };

  if (subjectsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton variant="card" />
        <Skeleton variant="card" />
      </div>
    );
  }

  if (subjectsQuery.isError) {
    return <ErrorState onRetry={() => void subjectsQuery.refetch()} />;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
          {t('curriculum.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {gradeTier === 'first'
            ? t('curriculum.subtitleFirst')
            : gradeTier === 'second'
              ? t('curriculum.subtitleSecond')
              : t('curriculum.subtitle')}
        </p>
      </div>

      {/* Subject Tabs + Status Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <Tabs
          ariaLabel={t('curriculum.title')}
          value={activeSubjectId}
          onChange={handleSubjectChange}
          items={subjects.map((sub) => ({
            value: sub.id,
            label: isAr ? sub.titleAr : sub.title,
            badge: sub.totalLessons,
          }))}
        />

        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'NotStarted', 'InProgress', 'Completed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={cn(
                'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition-all',
                statusFilter === status
                  ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                  : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--brand-teal)] hover:text-[var(--text)]',
              )}
            >
              {t(`curriculum.filters.${status}`)}
            </button>
          ))}
        </div>
      </div>

      {unitsQuery.isLoading ? (
        <div className="space-y-4">
          <Skeleton variant="card" />
          <Skeleton variant="card" />
        </div>
      ) : unitsQuery.isError ? (
        <ErrorState onRetry={() => void unitsQuery.refetch()} />
      ) : (
        <div className="space-y-4">
          {(unitsQuery.data ?? []).map((unit) => {
            const isExpanded = !collapsedUnits[unit.id];
            const filteredLessons =
              statusFilter === 'all'
                ? unit.lessons
                : unit.lessons.filter((l) => l.status === statusFilter);

            return (
              <Card key={unit.id} padding="md" className="space-y-4">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleUnit(unit.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 text-start"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--ice-halo-surface)] font-mono text-sm font-extrabold text-[var(--ice-halo-ink)]">
                      {String(unit.unitNumber).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-base sm:text-lg font-extrabold text-[var(--text)] truncate">
                        {isAr ? unit.titleAr : unit.title}
                      </h2>
                      <p className="text-xs text-[var(--text-muted)]">
                        {t('common.unitOfTotal', {
                          completed: unit.completedLessons,
                          total: unit.totalLessons,
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:block w-36">
                      <ProgressBar
                        variant="segmented"
                        value={unit.completionPercent}
                        segments={Math.max(1, unit.totalLessons)}
                        tone="ice"
                        size="sm"
                      />
                    </div>
                    <ChevronDown
                      className={cn(
                        'h-5 w-5 text-[var(--text-muted)] transition-transform',
                        isExpanded && 'rotate-180',
                      )}
                      aria-hidden="true"
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                    {filteredLessons.length === 0 ? (
                      <EmptyState mascot="codo" title={t('curriculum.emptyFiltered')} className="py-4" />
                    ) : (
                      filteredLessons.map((lesson) => (
                        <Link
                          key={lesson.id}
                          to={`/app/lessons/${lesson.id}`}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 transition-all hover:border-[var(--brand-teal)] hover:bg-[var(--surface)]"
                        >
                          <div className="flex items-start sm:items-center gap-3 min-w-0">
                            <LessonStatusIcon status={lesson.status} />
                            <div className="min-w-0 space-y-1">
                              <div className="text-sm font-extrabold text-[var(--text)] truncate">
                                {isAr ? lesson.titleAr : lesson.title}
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                  {t('common.minutes', { count: lesson.estimatedMinutes })}
                                </span>
                                <span>• {lesson.textbookPage}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {lesson.hasExercises && (
                              <Chip variant="ice" size="sm">
                                <Code2 className="h-3 w-3" aria-hidden="true" />
                                <span>{t('curriculum.hasExercises')}</span>
                              </Chip>
                            )}
                            {lesson.hasQuiz && (
                              <Chip variant="lavender" size="sm">
                                <FileQuestion className="h-3 w-3" aria-hidden="true" />
                                <span>{t('curriculum.hasQuiz')}</span>
                              </Chip>
                            )}
                            <LessonStatusChip status={lesson.status} />
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
