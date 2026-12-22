import { useCallback, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Clock, Trophy } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import { Button, Card, Chip, EmptyState, ErrorState, Skeleton } from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { formatDateTime } from '../../../lib/utils/format';
import { studentApi } from '../api/studentApi';
import { AssessmentAttemptRunner } from '../components/AssessmentAttemptRunner';
import { studentKeys } from '../hooks/useStudentQueries';
import type { StartedAssessmentAttempt } from '../types';

function activeExamStorageKey(userId: string | undefined, examId: string): string {
  return `codebac.activeMockExam.${userId || 'anon'}.${examId}`;
}

function readStoredAttempt(
  userId: string | undefined,
  examId: string,
): StartedAssessmentAttempt | null {
  if (!examId) return null;
  try {
    const raw = window.sessionStorage.getItem(activeExamStorageKey(userId, examId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StartedAssessmentAttempt;
    if (!parsed?.attemptId) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredAttempt(
  userId: string | undefined,
  examId: string,
  attempt: StartedAssessmentAttempt,
): void {
  try {
    window.sessionStorage.setItem(activeExamStorageKey(userId, examId), JSON.stringify(attempt));
  } catch {
    // Ignore storage failures
  }
}

function clearStoredAttempt(userId: string | undefined, examId: string): void {
  try {
    window.sessionStorage.removeItem(activeExamStorageKey(userId, examId));
  } catch {
    // Ignore storage failures
  }
}

export function MockExamsListPage() {
  const { t } = useTranslation('student');
  const examsQuery = useQuery({
    queryKey: studentKeys.mockExams(),
    queryFn: studentApi.getMockExams,
  });

  if (examsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton variant="card" />
      </div>
    );
  }

  if (examsQuery.isError) {
    return <ErrorState onRetry={() => void examsQuery.refetch()} />;
  }

  const exams = examsQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
          {t('mockExams.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{t('mockExams.subtitle')}</p>
      </div>

      {exams.length === 0 ? (
        <EmptyState
          icon={<Trophy className="h-6 w-6" aria-hidden="true" />}
          title={t('mockExams.empty')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exams.map((exam) => {
            const exhausted = exam.attemptsUsed >= exam.maxAttempts;
            return (
              <Card key={exam.id} padding="md" className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Chip variant="ice" size="sm">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      <span>{t('mockExams.duration', { count: exam.durationMinutes ?? 45 })}</span>
                    </Chip>
                    <Chip variant="lavender" size="sm">
                      {t(`common.scorePolicy.${exam.scorePolicy}`)}
                    </Chip>
                  </div>
                  <h2 className="text-lg font-extrabold text-[var(--text)]">{exam.title}</h2>
                  <p className="text-xs text-[var(--text-muted)]">{exam.unitTitle}</p>
                </div>

                <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
                    <span>
                      {t('quizzes.attemptsUsed', {
                        used: exam.attemptsUsed,
                        max: exam.maxAttempts,
                      })}
                    </span>
                    <span>
                      {exam.countedScore !== null
                        ? t('quizzes.countedScore', {
                            score: exam.countedScore,
                            max: exam.maxScore,
                          })
                        : t('quizzes.notAttempted')}
                    </span>
                  </div>

                  <Link
                    to={`/app/mock-exams/${exam.id}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2.5 text-xs font-bold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
                  >
                    <span>{exhausted ? t('quizzes.attemptsExhausted') : t('mockExams.start')}</span>
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function MockExamStartPage() {
  const { examId = '' } = useParams();
  const { t, i18n } = useTranslation('student');
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pushToast } = useToast();

  const detailQuery = useQuery({
    queryKey: studentKeys.mockExamDetail(examId),
    queryFn: () => studentApi.getMockExamDetail(examId),
    enabled: Boolean(examId),
  });

  const startMutation = useMutation({
    mutationFn: () => studentApi.startMockExamAttempt(examId),
    onSuccess: (attempt) => {
      writeStoredAttempt(user?.id, examId, attempt);
      navigate(`/app/mock-exams/${examId}/live`, {
        replace: true,
        state: { attempt },
      });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  if (detailQuery.isLoading) return <Skeleton variant="card" />;
  if (detailQuery.isError || !detailQuery.data) {
    return <ErrorState onRetry={() => void detailQuery.refetch()} />;
  }

  const detail = detailQuery.data;
  const attemptsLeft = Math.max(0, detail.maxAttempts - detail.attemptsUsed);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        to="/app/mock-exams"
        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--brand-teal)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
        <span>{t('mockExams.title')}</span>
      </Link>

      <Card padding="lg" className="space-y-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Chip variant="ice" size="sm">
              <Clock className="h-3 w-3" aria-hidden="true" />
              <span>{t('mockExams.duration', { count: detail.durationMinutes ?? 45 })}</span>
            </Chip>
            <Chip variant="lavender" size="sm">
              {t(`common.scorePolicy.${detail.scorePolicy}`)}
            </Chip>
            <Chip variant={attemptsLeft > 0 ? 'butter' : 'danger'} size="sm">
              {t('quizTake.attemptsLeft', { count: attemptsLeft })}
            </Chip>
          </div>
          <h1 className="text-2xl font-extrabold text-[var(--text)]">{detail.title}</h1>
        </div>

        <div className="space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
          <h2 className="text-sm font-extrabold text-[var(--text)]">{t('mockExams.rulesTitle')}</h2>
          <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
            {detail.rules.map((r, i) => (
              <li key={i}>• {r}</li>
            ))}
          </ul>
        </div>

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
                    to={`/app/mock-exams/${examId}/attempts/${item.attemptId}`}
                    className="font-extrabold text-[var(--brand-teal)] hover:underline"
                  >
                    {t('quizzes.viewResult')}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {attemptsLeft === 0 ? (
          <EmptyState
            icon={<Trophy className="h-6 w-6" aria-hidden="true" />}
            title={t('quizTake.noAttemptsTitle')}
            description={t('quizTake.noAttemptsDesc')}
            action={
              detail.latestAttemptId ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    navigate(`/app/mock-exams/${examId}/attempts/${detail.latestAttemptId}`)
                  }
                >
                  {t('quizzes.reviewLast')}
                </Button>
              ) : undefined
            }
            className="py-4"
          />
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            {detail.latestAttemptId && (
              <Link
                to={`/app/mock-exams/${examId}/attempts/${detail.latestAttemptId}`}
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
              {t('mockExams.beginExam')}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}

export function MockExamLivePage() {
  const { examId = '' } = useParams();
  const location = useLocation();
  const { user } = useAuth();

  const routeState = location.state as { attempt?: StartedAssessmentAttempt } | null;
  const initialAttempt = routeState?.attempt ?? readStoredAttempt(user?.id, examId);

  useEffect(() => {
    if (routeState?.attempt && examId) {
      writeStoredAttempt(user?.id, examId, routeState.attempt);
    }
  }, [examId, routeState?.attempt, user?.id]);

  const fallbackStart = useQuery({
    queryKey: ['student', 'mockLiveFallback', examId, user?.id],
    queryFn: async () => {
      const started = await studentApi.startMockExamAttempt(examId);
      writeStoredAttempt(user?.id, examId, started);
      return started;
    },
    enabled: !initialAttempt && Boolean(examId),
    staleTime: Infinity,
    retry: false,
  });

  const attempt = initialAttempt ?? fallbackStart.data ?? null;

  const handleFinished = useCallback(() => {
    clearStoredAttempt(user?.id, examId);
  }, [examId, user?.id]);

  if (!attempt) {
    if (fallbackStart.isError) {
      return <ErrorState onRetry={() => void fallbackStart.refetch()} />;
    }
    return <Skeleton variant="card" />;
  }

  return (
    <AssessmentAttemptRunner
      kind="mockExam"
      assessmentId={examId}
      attempt={attempt}
      onFinished={handleFinished}
    />
  );
}
