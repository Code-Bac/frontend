import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, Card, Chip, ErrorState, Skeleton } from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import { studentApi } from '../api/studentApi';
import { GradeRestrictedState } from '../components/GradeRestrictedState';
import { studentKeys, useStudentGradeKey } from '../hooks/useStudentQueries';
import { isGradeRestrictedError } from '../utils/gradeScope';

function AssessmentResultView({ kind }: { kind: 'quiz' | 'mockExam' }) {
  const params = useParams();
  const assessmentId = (kind === 'quiz' ? params.quizId : params.examId) || '';
  const attemptId = params.attemptId || '';
  const { t } = useTranslation('student');
  const gradeKey = useStudentGradeKey();
  const navigate = useNavigate();

  const resultQuery = useQuery({
    queryKey:
      kind === 'quiz'
        ? studentKeys.quizResult(assessmentId, attemptId, gradeKey)
        : studentKeys.mockExamResult(assessmentId, attemptId, gradeKey),
    queryFn: () =>
      kind === 'quiz'
        ? studentApi.getQuizAttemptResult(assessmentId, attemptId)
        : studentApi.getMockExamAttemptResult(assessmentId, attemptId),
    enabled: Boolean(assessmentId && attemptId),
    retry: false,
  });

  if (resultQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton variant="card" />
        <Skeleton variant="card" />
      </div>
    );
  }

  if (resultQuery.isError && isGradeRestrictedError(resultQuery.error)) {
    return <GradeRestrictedState />;
  }

  if (resultQuery.isError || !resultQuery.data) {
    return <ErrorState onRetry={() => void resultQuery.refetch()} />;
  }

  const res = resultQuery.data;
  const backUrl = kind === 'quiz' ? '/app/quizzes' : '/app/mock-exams';
  const retakeUrl =
    kind === 'quiz' ? `/app/quizzes/${assessmentId}` : `/app/mock-exams/${assessmentId}`;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={backUrl}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--brand-teal)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          <span>{kind === 'quiz' ? t('quizzes.title') : t('mockExams.title')}</span>
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            disabled={res.attemptsRemaining <= 0}
            title={res.attemptsRemaining <= 0 ? t('result.retakeDisabled') : undefined}
            onClick={() => navigate(retakeUrl)}
          >
            {res.attemptsRemaining > 0 ? t('result.retake') : t('result.retakeDisabled')}
          </Button>
        </div>
      </div>

      {/* Top Score Banner */}
      <Card padding="lg" variant="bezel" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-on-bezel)]">
            {res.title}
          </h1>
          {res.newBadge && (
            <Chip variant="butter" size="sm">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {t('result.newBadge', {
                  badge: t(`common.badges.${res.newBadge}`, res.newBadge),
                })}
              </span>
            </Chip>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-[var(--bezel-border)] bg-[var(--bezel-editor-bg)] p-4">
            <span className="text-xs text-[var(--text-muted-on-bezel)]">{t('result.score')}</span>
            <div className="mt-1 text-2xl font-extrabold text-[var(--ice-halo)]">
              {res.score} / {res.maxScore}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--bezel-border)] bg-[var(--bezel-editor-bg)] p-4">
            <span className="text-xs text-[var(--text-muted-on-bezel)]">
              {t('result.countedScore')} ({t(`common.scorePolicy.${res.scorePolicy}`)})
            </span>
            <div className="mt-1 text-2xl font-extrabold text-[var(--text-on-bezel)]">
              {res.countedScore} / {res.maxScore}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--bezel-border)] bg-[var(--bezel-editor-bg)] p-4">
            <span className="text-xs text-[var(--text-muted-on-bezel)]">
              {t('result.pointsEarned')}
            </span>
            <div className="mt-1 text-2xl font-extrabold text-[var(--butter-pill)]">
              +{t('common.pts', { count: res.pointsAwarded })}
            </div>
          </div>
        </div>
      </Card>

      {/* Topic Breakdown for Mock Exam */}
      {res.topicBreakdown && res.topicBreakdown.length > 0 && (
        <Card padding="md" className="space-y-3">
          <h2 className="text-base font-extrabold text-[var(--text)]">
            {t('result.topicPerformance')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {res.topicBreakdown.map((tb) => {
              const pct = tb.total > 0 ? Math.round((tb.correct / tb.total) * 100) : 0;
              return (
                <div
                  key={tb.topicTitle}
                  className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3"
                >
                  <span className="text-xs font-bold text-[var(--text)]">{tb.topicTitle}</span>
                  <Chip variant={pct >= 80 ? 'success' : 'warning'} size="sm">
                    {tb.correct}/{tb.total} ({pct}%)
                  </Chip>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Weak Topics & Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card padding="md" className="space-y-3">
          <h2 className="text-base font-extrabold text-[var(--text)]">{t('result.weakTopics')}</h2>
          {res.weakTopics.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">{t('dashboard.weakTopicsEmpty')}</p>
          ) : (
            <div className="space-y-2">
              {res.weakTopics.map((wt) => (
                <Link
                  key={wt.lessonId}
                  to={`/app/lessons/${wt.lessonId}`}
                  className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 hover:border-[var(--brand-teal)]"
                >
                  <span className="text-xs font-bold text-[var(--text)]">{wt.lessonTitle}</span>
                  <Chip variant="warning" size="sm">
                    {t('common.accuracy', { pct: wt.accuracyPercent })}
                  </Chip>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card padding="md" className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
            <h2 className="text-base font-extrabold text-[var(--text)]">
              {t('result.recommendations')}
            </h2>
          </div>

          {res.recommendationsStatus === 'unavailable' ? (
            <div className="flex items-start gap-2 rounded-2xl border border-[var(--warning-border)] bg-[var(--warning-surface)]/40 p-3 text-xs text-[var(--warning-ink)]">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('result.recommendationsUnavailable')}</span>
            </div>
          ) : res.recommendations.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              {t('dashboard.recommendedEmpty')}
            </p>
          ) : (
            <div className="space-y-2">
              {res.recommendations.map((rec) => (
                <Link
                  key={rec.lessonId}
                  to={`/app/lessons/${rec.lessonId}`}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 hover:border-[var(--brand-teal)]"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[var(--text)] truncate">
                      {rec.lessonTitle}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">{rec.reason}</div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Per-Question Breakdown */}
      <Card padding="md" className="space-y-4">
        <h2 className="text-lg font-extrabold text-[var(--text)]">{t('result.breakdown')}</h2>
        <div className="space-y-3">
          {res.questions.map((q, idx) => (
            <div
              key={q.questionId}
              className={cn(
                'rounded-2xl border p-4 space-y-2',
                q.correct
                  ? 'border-[var(--success-border)] bg-[var(--success-surface)]/25'
                  : 'border-[var(--danger-border)] bg-[var(--danger-surface)]/25',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[var(--text)]">
                  {idx + 1}. {q.questionText}
                </h3>
                {q.correct ? (
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-[var(--success-ink)]"
                    aria-hidden="true"
                  />
                ) : (
                  <XCircle
                    className="h-5 w-5 shrink-0 text-[var(--danger-ink)]"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs">
                <span>
                  <strong className="text-[var(--text-muted)]">{t('result.yourAnswer')}</strong>{' '}
                  <span className="font-bold text-[var(--text)]">
                    {q.chosenOptionText ?? t('result.unanswered')}
                  </span>
                </span>
                {!q.correct && (
                  <span>
                    <strong className="text-[var(--text-muted)]">
                      {t('result.correctAnswer')}
                    </strong>{' '}
                    <span className="font-bold text-[var(--success-ink)]">
                      {q.correctOptionText}
                    </span>
                  </span>
                )}
              </div>

              <p className="text-xs text-[var(--text-secondary)]">
                <strong>{t('result.explanation')}:</strong> {q.explanation}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function QuizResultPage() {
  return <AssessmentResultView kind="quiz" />;
}

export function MockExamResultPage() {
  return <AssessmentResultView kind="mockExam" />;
}
