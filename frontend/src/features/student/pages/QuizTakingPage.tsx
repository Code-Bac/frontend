import { useState } from 'react';
import { ArrowLeft, FileQuestion, Lock } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../../app/providers/ToastProvider';
import { Button, Card, Chip, EmptyState, ErrorState, Skeleton } from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { formatDateTime } from '../../../lib/utils/format';
import { studentApi } from '../api/studentApi';
import { AssessmentAttemptRunner } from '../components/AssessmentAttemptRunner';
import { GradeRestrictedState } from '../components/GradeRestrictedState';
import { studentKeys, useStudentGradeKey } from '../hooks/useStudentQueries';
import type { StartedAssessmentAttempt } from '../types';
import { isGradeRestrictedError } from '../utils/gradeScope';

export function QuizTakingPage() {
  const { quizId = '' } = useParams();
  const { t, i18n } = useTranslation('student');
  const gradeKey = useStudentGradeKey();
  const navigate = useNavigate();
  const { pushToast } = useToast();

  const detailQuery = useQuery({
    queryKey: studentKeys.quizDetail(quizId, gradeKey),
    queryFn: () => studentApi.getQuizDetail(quizId),
    enabled: Boolean(quizId),
    retry: false,
  });

  const [attempt, setAttempt] = useState<StartedAssessmentAttempt | null>(null);

  const startMutation = useMutation({
    mutationFn: () => studentApi.startQuizAttempt(quizId),
    onSuccess: (started) => {
      setAttempt(started);
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton variant="card" />
      </div>
    );
  }

  if (detailQuery.isError && isGradeRestrictedError(detailQuery.error)) {
    return <GradeRestrictedState />;
  }

  if (detailQuery.isError || !detailQuery.data) {
    return <ErrorState onRetry={() => void detailQuery.refetch()} />;
  }

  const detail = detailQuery.data;
  const attemptsLeft = Math.max(0, detail.maxAttempts - detail.attemptsUsed);

  if (attempt) {
    return <AssessmentAttemptRunner kind="quiz" assessmentId={quizId} attempt={attempt} />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        to="/app/quizzes"
        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--brand-teal)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
        <span>{t('quizzes.title')}</span>
      </Link>

      <Card padding="lg" className="space-y-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Chip variant="lavender" size="sm">
              {t(`common.scorePolicy.${detail.scorePolicy}`)}
            </Chip>
            <Chip variant="ice" size="sm">
              {t('quizTake.questionCount', { count: detail.questionCount })}
            </Chip>
            <Chip variant={attemptsLeft > 0 ? 'butter' : 'danger'} size="sm">
              {t('quizTake.attemptsLeft', { count: attemptsLeft })}
            </Chip>
          </div>
          <h1 className="text-2xl font-extrabold text-[var(--text)]">{detail.title}</h1>
          <p className="text-xs text-[var(--text-secondary)]">
            {detail.unitTitle} {detail.lessonTitle ? `• ${detail.lessonTitle}` : ''}
          </p>
        </div>

        <ul className="space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 text-xs text-[var(--text-secondary)]">
          {detail.rules.map((r, idx) => (
            <li key={idx}>• {r}</li>
          ))}
        </ul>

        {detail.attemptsHistory && detail.attemptsHistory.length > 0 && (
          <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
            <h2 className="text-sm font-extrabold text-[var(--text)]">
              {t('quizzes.previousAttemptsTitle')}
            </h2>
            <div className="space-y-2">
              {detail.attemptsHistory.map((item) => (
                <div
                  key={item.attemptId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip variant="ice" size="sm">
                      {t('quizzes.attemptLabel', { num: item.attemptNo })}
                    </Chip>
                    <span dir="ltr" className="font-mono font-extrabold text-[var(--text)]">
                      {item.score} / {item.maxScore}
                    </span>
                    <span className="tabular-nums text-[var(--text-muted)]">
                      {formatDateTime(item.submittedAt, i18n.language)}
                    </span>
                  </div>
                  <Link
                    to={`/app/quizzes/${quizId}/attempts/${item.attemptId}`}
                    className="font-extrabold text-[var(--brand-teal)] hover:underline"
                  >
                    {t('quizzes.viewResult')}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {detail.locked ? (
          <EmptyState
            icon={<Lock className="h-6 w-6" aria-hidden="true" />}
            title={t('common.locked')}
            description={t('lesson.quizLockedNote')}
            className="py-4"
          />
        ) : attemptsLeft === 0 ? (
          <div className="space-y-3">
            <EmptyState
              icon={<FileQuestion className="h-6 w-6" aria-hidden="true" />}
              title={t('quizTake.noAttemptsTitle')}
              description={t('quizTake.noAttemptsDesc')}
              action={
                detail.latestAttemptId ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      navigate(`/app/quizzes/${quizId}/attempts/${detail.latestAttemptId}`)
                    }
                  >
                    {t('quizzes.reviewLast')}
                  </Button>
                ) : undefined
              }
              className="py-4"
            />
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            {detail.latestAttemptId && (
              <Link
                to={`/app/quizzes/${quizId}/attempts/${detail.latestAttemptId}`}
                className="text-xs font-extrabold text-[var(--brand-teal)] underline underline-offset-4"
              >
                {t('quizzes.reviewLast')}
              </Link>
            )}
            <Button
              shimmer
              size="lg"
              loading={startMutation.isPending}
              onClick={() => startMutation.mutate()}
            >
              {t('quizTake.startQuiz')}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
