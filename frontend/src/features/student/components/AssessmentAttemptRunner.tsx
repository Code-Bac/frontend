import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Flag } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useBlocker, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import { Button, Card, Chip, ConfirmModal } from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { formatClockSeconds } from '../../../lib/utils/format';
import { studentApi } from '../api/studentApi';
import { studentKeys } from '../hooks/useStudentQueries';
import type { StartedAssessmentAttempt } from '../types';

export interface AssessmentAttemptRunnerProps {
  kind: 'quiz' | 'mockExam';
  assessmentId: string;
  attempt: StartedAssessmentAttempt;
  onFinished?: () => void;
}

export function AssessmentAttemptRunner({
  kind,
  assessmentId,
  attempt,
  onFinished,
}: AssessmentAttemptRunnerProps) {
  const { t } = useTranslation('student');
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { updateUser } = useAuth();
  const { pushToast } = useToast();

  const isTimed = kind === 'mockExam' && Boolean(attempt.expiresAt);
  const [answers, setAnswers] = useState<Record<string, string>>(() => ({
    ...(attempt.savedAnswers ?? {}),
  }));
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [autoSubmitFailed, setAutoSubmitFailed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    if (!attempt.expiresAt) return 0;
    return Math.max(0, Math.floor((new Date(attempt.expiresAt).getTime() - Date.now()) / 1000));
  });

  const bypassBlockerRef = useRef(false);
  const autoSubmittedRef = useRef(false);
  const answersRef = useRef(answers);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  // Warn before browser tab unload while attempt is active
  useEffect(() => {
    if (submitted) return undefined;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [submitted]);

  // Warn before in-app route transitions unless submitting intentionally
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !submitted && !bypassBlockerRef.current && currentLocation.pathname !== nextLocation.pathname,
  );

  const submitMutation = useMutation({
    mutationFn: async () => {
      const formatted = Object.entries(answersRef.current).map(
        ([questionId, selectedOptionId]) => ({
          questionId,
          selectedOptionId,
        }),
      );
      return kind === 'quiz'
        ? studentApi.submitQuizAttempt(assessmentId, attempt.attemptId, formatted)
        : studentApi.submitMockExamAttempt(assessmentId, attempt.attemptId, formatted);
    },
    onSuccess: (res) => {
      updateUser({ totalPoints: res.totalPoints, isFirstLogin: false });
      const targetUrl =
        kind === 'quiz'
          ? `/app/quizzes/${assessmentId}/attempts/${res.attemptId}`
          : `/app/mock-exams/${assessmentId}/attempts/${res.attemptId}`;
      bypassBlockerRef.current = true;
      setSubmitted(true);
      setConfirmOpen(false);
      onFinished?.();
      void qc.invalidateQueries({ queryKey: studentKeys.all });
      navigate(targetUrl, { replace: true });
    },
    onError: (err) => {
      if (autoSubmittedRef.current) {
        setAutoSubmitFailed(true);
      }
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const submitMutateRef = useRef(submitMutation.mutate);
  const isSubmittingRef = useRef(submitMutation.isPending);
  const toastRef = useRef(pushToast);
  const autoSubmitNoticeRef = useRef(t('mockExams.autoSubmitNotice'));

  useEffect(() => {
    submitMutateRef.current = submitMutation.mutate;
    isSubmittingRef.current = submitMutation.isPending;
    toastRef.current = pushToast;
    autoSubmitNoticeRef.current = t('mockExams.autoSubmitNotice');
  });

  // Stable interval effect: only re-runs if attemptId/expiresAt changes, never per tick or click
  useEffect(() => {
    if (!isTimed || !attempt.expiresAt) return undefined;
    const expiryMs = new Date(attempt.expiresAt).getTime();

    const tick = () => {
      const remaining = Math.max(0, Math.floor((expiryMs - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0 && !autoSubmittedRef.current && !isSubmittingRef.current) {
        autoSubmittedRef.current = true;
        toastRef.current({ tone: 'warning', title: autoSubmitNoticeRef.current });
        submitMutateRef.current();
      }
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [attempt.attemptId, attempt.expiresAt, isTimed]);

  const handleSelectOption = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    const payload = [{ questionId, selectedOptionId: optionId }];
    const req =
      kind === 'quiz'
        ? studentApi.saveQuizAnswers(assessmentId, attempt.attemptId, payload)
        : studentApi.saveMockExamAnswers(assessmentId, attempt.attemptId, payload);

    void req.catch((err) => {
      pushToast({ tone: 'warning', title: getApiErrorMessage(err) });
    });
  };

  const questions = attempt.questions;
  const activeQ = questions[currentIdx];
  const unansweredCount = questions.filter((q) => !answers[q.id]).length;
  const isFinalFive = isTimed && secondsLeft <= 300;

  return (
    <div className={cn('space-y-5', kind === 'quiz' && 'mx-auto max-w-3xl')}>
      {/* Header / Sticky Exam Timer */}
      {isTimed ? (
        <div className="sticky top-2 z-30 flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-[var(--bezel-border)] bg-[var(--bezel)] px-4 py-3 text-[var(--text-on-bezel)] shadow-bezel">
          <div className="min-w-0">
            <div className="text-xs text-[var(--text-muted-on-bezel)] truncate">
              {attempt.title}
            </div>
            <div className="text-sm font-extrabold">
              {t('quizTake.questionOf', { current: currentIdx + 1, total: questions.length })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-sm font-extrabold',
                isFinalFive
                  ? 'bg-[var(--danger-surface)] text-[var(--danger-ink)] border border-[var(--danger-border)]'
                  : 'bg-[var(--surface-teal)] text-[var(--ice-halo)]',
              )}
              dir="ltr"
            >
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formatClockSeconds(secondsLeft)}</span>
            </div>

            <Button size="sm" variant="pastel" onClick={() => setConfirmOpen(true)}>
              {t('quizTake.submit')}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[var(--text-muted)]">{attempt.title}</span>
            <h1 className="text-xl font-extrabold text-[var(--text)]">
              {t('quizTake.questionOf', { current: currentIdx + 1, total: questions.length })}
            </h1>
          </div>
          <Button variant="primary" onClick={() => setConfirmOpen(true)}>
            {t('quizTake.submit')}
          </Button>
        </div>
      )}

      {autoSubmitFailed && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-surface)] px-4 py-3 text-xs font-extrabold text-[var(--danger-ink)]"
        >
          <span>{t('mockExams.autoSubmitFailed')}</span>
          <Button
            size="sm"
            variant="danger"
            loading={submitMutation.isPending}
            onClick={() => submitMutation.mutate()}
          >
            {t('mockExams.retrySubmit')}
          </Button>
        </div>
      )}

      {isFinalFive && !autoSubmitFailed && (
        <div className="rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-surface)] px-4 py-2 text-xs font-extrabold text-[var(--danger-ink)]">
          {t('mockExams.finalFiveWarning')}
        </div>
      )}

      {/* Question Navigator */}
      <nav
        aria-label={t('quizTake.navigatorLabel')}
        className="flex flex-wrap gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
      >
        {questions.map((q, idx) => {
          const answered = Boolean(answers[q.id]);
          const isFlagged = Boolean(flagged[q.id]);
          const active = idx === currentIdx;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className={cn(
                'relative inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-xl px-2.5 text-xs font-extrabold transition-all',
                active
                  ? 'bg-[var(--primary)] text-[var(--primary-fg)] shadow-sm'
                  : answered
                    ? 'bg-[var(--success-surface)] text-[var(--success-ink)] border border-[var(--success-border)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border border-[var(--border)]',
              )}
            >
              <span>{idx + 1}</span>
              {kind === 'mockExam' && isFlagged && (
                <span
                  aria-label={t('mockExams.flagged')}
                  className="absolute -top-1 -end-1 h-2.5 w-2.5 rounded-full bg-[var(--warning-ink)]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Active Question Card */}
      {activeQ && (
        <Card padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {kind === 'mockExam' ? (
                <Chip variant="ice" size="sm">
                  {activeQ.topicTitle}
                </Chip>
              ) : (
                <Chip variant="ice" size="sm">
                  {t(`common.questionType.${activeQ.questionType}`)}
                </Chip>
              )}
              {answers[activeQ.id] && (
                <Chip variant="success" size="sm">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  <span>{t('common.status.Completed')}</span>
                </Chip>
              )}
            </div>

            {kind === 'mockExam' && (
              <Button
                size="sm"
                variant={flagged[activeQ.id] ? 'secondary' : 'ghost'}
                onClick={() => setFlagged((prev) => ({ ...prev, [activeQ.id]: !prev[activeQ.id] }))}
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {flagged[activeQ.id] ? t('mockExams.flagged') : t('mockExams.flagReview')}
                </span>
              </Button>
            )}
          </div>

          <h2 className="text-lg font-extrabold text-[var(--text)] leading-snug">
            {activeQ.questionText}
          </h2>

          <div className="space-y-2.5" role="radiogroup" aria-label={activeQ.questionText}>
            {activeQ.options.map((opt) => {
              const selected = answers[activeQ.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleSelectOption(activeQ.id, opt.id)}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-4 text-start text-sm font-semibold transition-all',
                    selected
                      ? 'border-2 border-[var(--brand-teal)] bg-[var(--ice-halo-surface)] text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--brand-teal)]',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                      selected
                        ? 'border-[var(--primary)] bg-[var(--primary)]'
                        : 'border-[var(--border)]',
                    )}
                  >
                    {selected && <span className="h-2 w-2 rounded-full bg-[var(--primary-fg)]" />}
                  </span>
                  <span>{opt.optionText}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
            <Button
              variant="secondary"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              <span>{t('quizTake.previous')}</span>
            </Button>

            {currentIdx < questions.length - 1 ? (
              <Button onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}>
                <span>{t('quizTake.next')}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Button>
            ) : (
              <Button shimmer onClick={() => setConfirmOpen(true)}>
                {t('quizTake.submit')}
              </Button>
            )}
          </div>
        </Card>
      )}

      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => submitMutation.mutate()}
        loading={submitMutation.isPending}
        title={t('quizTake.confirmTitle')}
        description={
          unansweredCount > 0
            ? t('quizTake.confirmUnanswered', { count: unansweredCount })
            : t('quizTake.confirmAllAnswered')
        }
        confirmLabel={t('quizTake.submit')}
      />

      <ConfirmModal
        open={blocker.state === 'blocked'}
        onClose={() => blocker.reset?.()}
        onConfirm={() => blocker.proceed?.()}
        tone="danger"
        title={t('quizTake.leaveWarning')}
        description=""
        confirmLabel={t('quizTake.leaveConfirm')}
        cancelLabel={t('quizTake.stayHere')}
      />
    </div>
  );
}
