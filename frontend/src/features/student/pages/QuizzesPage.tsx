import { useState } from 'react';
import { ArrowRight, FileQuestion, Lock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Card, Chip, EmptyState, ErrorState, Select, Skeleton } from '../../../components/ui';
import { studentApi } from '../api/studentApi';
import { studentKeys, useAllowedGradeScope, useStudentGradeKey } from '../hooks/useStudentQueries';

export function QuizzesPage() {
  const { t, i18n } = useTranslation('student');
  const isAr = i18n.language.startsWith('ar');
  const gradeKey = useStudentGradeKey();
  const [unitId, setUnitId] = useState('');

  const gradeScope = useAllowedGradeScope();
  const { units } = gradeScope;
  const effectiveUnitId = unitId && units.some((u) => u.id === unitId) ? unitId : '';
  const quizzesQuery = useQuery({
    queryKey: studentKeys.quizzes(effectiveUnitId || undefined, gradeKey),
    queryFn: () => studentApi.getQuizzes(effectiveUnitId ? { unitId: effectiveUnitId } : undefined),
  });

  if (quizzesQuery.isLoading || (gradeScope.gradeTier && gradeScope.isLoading)) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-56" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton variant="card" />
          <Skeleton variant="card" />
        </div>
      </div>
    );
  }

  if (quizzesQuery.isError) {
    return <ErrorState onRetry={() => void quizzesQuery.refetch()} />;
  }

  const rawQuizzes = quizzesQuery.data ?? [];
  const quizzes = gradeScope.gradeTier
    ? gradeScope.isReady
      ? rawQuizzes.filter((q) => gradeScope.unitIds.has(q.unitId))
      : []
    : rawQuizzes;
  const unitOptions = [
    { value: '', label: t('quizzes.allUnits') },
    ...units.map((u) => ({
      value: u.id,
      label: isAr ? u.titleAr : `Unit ${u.unitNumber}: ${u.title}`,
    })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
            {t('quizzes.title')}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('quizzes.subtitle')}</p>
        </div>

        <Select
          aria-label={t('quizzes.allUnits')}
          value={effectiveUnitId}
          onChange={(e) => setUnitId(e.target.value)}
          options={unitOptions}
          variant="pill"
          className="sm:w-64"
        />
      </div>

      {quizzes.length === 0 ? (
        <EmptyState
          icon={<FileQuestion className="h-6 w-6" aria-hidden="true" />}
          title={t('quizzes.empty')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quizzes.map((quiz) => {
            const exhausted = quiz.attemptsUsed >= quiz.maxAttempts;
            return (
              <Card key={quiz.id} padding="md" className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Chip variant={quiz.locked ? 'neutral' : 'ice'} size="sm">
                      {quiz.locked && <Lock className="h-3 w-3" aria-hidden="true" />}
                      <span>{quiz.locked ? t('common.locked') : t('common.open')}</span>
                    </Chip>
                    <Chip variant="lavender" size="sm">
                      {t(`common.scorePolicy.${quiz.scorePolicy}`)}
                    </Chip>
                  </div>

                  <h2 className="text-lg font-extrabold text-[var(--text)]">{quiz.title}</h2>
                  {quiz.lessonTitle && (
                    <p className="text-xs text-[var(--text-secondary)]">{quiz.lessonTitle}</p>
                  )}
                </div>

                <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[var(--text-muted)]">
                    <span>
                      {t('quizzes.attemptsUsed', {
                        used: quiz.attemptsUsed,
                        max: quiz.maxAttempts,
                      })}
                    </span>
                    <span>
                      {quiz.countedScore !== null
                        ? t('quizzes.countedScore', {
                            score: quiz.countedScore,
                            max: quiz.maxScore,
                          })
                        : t('quizzes.notAttempted')}
                    </span>
                  </div>

                  {quiz.locked ? (
                    <Link
                      to={quiz.lessonId ? `/app/lessons/${quiz.lessonId}` : '/app/curriculum'}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2 text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--brand-teal)]"
                    >
                      {t('lesson.quizLockedNote')}
                    </Link>
                  ) : (
                    <Link
                      to={`/app/quizzes/${quiz.id}`}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2.5 text-xs font-bold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
                    >
                      <span>{exhausted ? t('quizzes.attemptsExhausted') : t('quizzes.start')}</span>
                      <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
