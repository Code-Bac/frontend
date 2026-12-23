import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import {
  Button,
  Card,
  Chip,
  ConfirmModal,
  ErrorState,
  Modal,
  Skeleton,
  Table,
  Tabs,
  Textarea,
  type TableColumn,
} from '../../../components/ui';
import { CodeEditor } from '../../../components/ui/CodeEditor';
import { MarkdownContent } from '../../../components/ui/MarkdownContent';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { getLanguageLabel } from '../../../lib/code/languages';
import { cn } from '../../../lib/utils/cn';
import { formatTime } from '../../../lib/utils/format';
import { GradeRestrictedState } from '../components/GradeRestrictedState';
import { DifficultyChip, ExerciseStatusChip } from '../components/StudentStatusChips';
import { studentApi } from '../api/studentApi';
import { studentKeys, useAllowedGradeScope, useStudentGradeKey } from '../hooks/useStudentQueries';
import type {
  CodeRunResponse,
  ExerciseDetail,
  ExerciseSubmissionRecord,
  ExerciseSubmissionResult,
} from '../types';
import { isGradeRestrictedError } from '../utils/gradeScope';

function draftStorageKey(userId: string | undefined, exerciseId: string): string {
  return `codebac.exerciseDraft.${userId || 'anon'}.${exerciseId}`;
}

function readDraft(userId: string | undefined, exerciseId: string): string | null {
  try {
    return window.localStorage.getItem(draftStorageKey(userId, exerciseId));
  } catch {
    return null;
  }
}

function saveDraft(userId: string | undefined, exerciseId: string, code: string): void {
  try {
    window.localStorage.setItem(draftStorageKey(userId, exerciseId), code);
  } catch {
    // Ignore storage quota failures
  }
}

function ExerciseWorkspace({ exercise }: { exercise: ExerciseDetail }) {
  const { t, i18n } = useTranslation('student');
  const qc = useQueryClient();
  const { user, updateUser } = useAuth();
  const gradeKey = useStudentGradeKey();
  const { pushToast } = useToast();

  const [mobileTab, setMobileTab] = useState<'problem' | 'code' | 'output'>('problem');
  const [code, setCode] = useState<string>(
    () => readDraft(user?.id, exercise.id) ?? exercise.starterCode,
  );
  const [stdin, setStdin] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const [runResult, setRunResult] = useState<CodeRunResponse | null>(null);
  const [submitResult, setSubmitResult] = useState<ExerciseSubmissionResult | null>(null);
  const [runnerError, setRunnerError] = useState<string | null>(null);
  const [viewedSubmission, setViewedSubmission] = useState<ExerciseSubmissionRecord | null>(null);
  const [solutionOpen, setSolutionOpen] = useState(false);

  const submissionsQuery = useQuery({
    queryKey: studentKeys.submissions(exercise.id),
    queryFn: () => studentApi.getSubmissions(exercise.id),
  });

  const activeReviewSubmissionId = submitResult?.submissionId ?? exercise.lastSubmissionId ?? '';
  const latestSubmissionPassed =
    submitResult !== null
      ? submitResult.passedTests === submitResult.totalTests
      : exercise.status === 'Solved';
  const shouldShowReview = latestSubmissionPassed && Boolean(activeReviewSubmissionId);

  const reviewQuery = useQuery({
    queryKey: studentKeys.review(exercise.id, activeReviewSubmissionId),
    queryFn: () => studentApi.getSubmissionReview(exercise.id, activeReviewSubmissionId),
    enabled: shouldShowReview,
    refetchInterval: (query) => (query.state.data?.status === 'pending' ? 2000 : false),
  });

  const runMutation = useMutation({
    mutationFn: () => studentApi.runCode({ language: exercise.language, sourceCode: code, stdin }),
    onMutate: () => {
      setRunnerError(null);
      setRunResult(null);
    },
    onSuccess: (res) => {
      setRunResult(res);
      setMobileTab('output');
    },
    onError: (err) => {
      setRunnerError(getApiErrorMessage(err));
      setMobileTab('output');
    },
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      studentApi.submitExercise(exercise.id, {
        language: exercise.language,
        sourceCode: code,
      }),
    onMutate: () => {
      setRunnerError(null);
    },
    onSuccess: (res) => {
      setSubmitResult(res);
      updateUser({ totalPoints: res.totalPoints, isFirstLogin: false });
      if (res.pointsAwarded > 0) {
        pushToast({ tone: 'success', title: t('exercise.solvedTitle') });
      }
      setMobileTab('output');
      void qc.invalidateQueries({ queryKey: studentKeys.exercise(exercise.id, gradeKey) });
      void qc.invalidateQueries({ queryKey: studentKeys.submissions(exercise.id) });
      void qc.invalidateQueries({ queryKey: studentKeys.all });
    },
    onError: (err) => {
      setRunnerError(getApiErrorMessage(err));
      setMobileTab('output');
    },
  });

  const hintMutation = useMutation({
    mutationFn: () => studentApi.requestHint(exercise.id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: studentKeys.exercise(exercise.id, gradeKey) });
    },
    onError: (err) => {
      pushToast({ tone: 'warning', title: getApiErrorMessage(err) });
    },
  });

  const handleCodeChange = (next: string) => {
    setCode(next);
    saveDraft(user?.id, exercise.id, next);
  };

  const confirmReset = () => {
    setCode(exercise.starterCode);
    saveDraft(user?.id, exercise.id, exercise.starterCode);
    setResetOpen(false);
  };

  const submitDisabled =
    exercise.submissionsUsed >= exercise.maxSubmissions || submitMutation.isPending;

  const unlockedSolutionCode = submitResult?.solutionCode ?? exercise.solutionCode;
  const isAttemptedExhausted =
    exercise.status === 'Attempted' ||
    (exercise.submissionsUsed >= exercise.maxSubmissions && exercise.status !== 'Solved');

  const columns: TableColumn<ExerciseSubmissionRecord>[] = [
    {
      key: 'time',
      header: t('exercise.colTime'),
      render: (r) => (
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          #{r.attemptNo} • {formatTime(r.submittedAt, i18n.language)}
        </span>
      ),
    },
    {
      key: 'result',
      header: t('exercise.colResult'),
      render: (r) => <ExerciseStatusChip status={r.status} />,
    },
    {
      key: 'tests',
      header: t('exercise.colTests'),
      render: (r) => (
        <span className="font-mono text-xs">
          {r.passedTests}/{r.totalTests}
        </span>
      ),
    },
    {
      key: 'action',
      header: t('exercise.colAction'),
      render: (r) => (
        <Button size="sm" variant="ghost" onClick={() => setViewedSubmission(r)}>
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('exercise.viewCode')}</span>
        </Button>
      ),
    },
  ];

  const problemPanel = (
    <div className="space-y-4">
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to={`/app/lessons/${exercise.lessonId}`}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--brand-teal)] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>
              {t('exercise.backToLesson')}: {exercise.lessonTitle}
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <DifficultyChip difficulty={exercise.difficulty} />
            <ExerciseStatusChip status={exercise.status} />
          </div>
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text)]">{exercise.title}</h1>
        <MarkdownContent content={exercise.statementMarkdown} />

        {/* Visible Test Cases */}
        <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
          <h2 className="text-sm font-extrabold text-[var(--text)]">
            {t('exercise.visibleTests')}
          </h2>
          <div className="space-y-2">
            {exercise.visibleTestCases.map((tc) => (
              <div
                key={tc.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 text-xs space-y-1"
                dir="ltr"
              >
                {tc.description && (
                  <div className="font-semibold text-[var(--text-muted)]">{tc.description}</div>
                )}
                <div className="flex flex-wrap gap-4 font-mono">
                  <span>
                    <strong className="text-[var(--text-muted)]">
                      {t('exercise.inputLabel')}:
                    </strong>{' '}
                    <span className="text-[var(--text)]">{tc.input}</span>
                  </span>
                  <span>
                    <strong className="text-[var(--text-muted)]">
                      {t('exercise.expectedLabel')}:
                    </strong>{' '}
                    <span className="text-[var(--brand-teal)]">{tc.expectedOutput}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Progressive Hints */}
      <Card padding="md" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-[var(--warning-ink)]" aria-hidden="true" />
            <h2 className="text-sm font-extrabold text-[var(--text)]">
              {t('exercise.hintsTitle')}
            </h2>
          </div>
          <Chip variant="butter" size="sm">
            {t('exercise.hintsCount', { used: exercise.hintsUsed, max: exercise.maxHints })}
          </Chip>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            disabled={exercise.hintsUsed >= 1 || hintMutation.isPending}
            onClick={() => hintMutation.mutate()}
          >
            {t('exercise.hint1Btn')}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={exercise.hintsUsed < 1 || exercise.hintsUsed >= 2 || hintMutation.isPending}
            onClick={() => hintMutation.mutate()}
          >
            {t('exercise.hint2Btn')}
          </Button>
        </div>

        {exercise.hints.length > 0 && (
          <div className="space-y-2 pt-1">
            {exercise.hints.map((hint, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[var(--butter-border)] bg-[var(--butter-surface)] p-3 text-xs font-semibold text-[var(--butter-ink)]"
              >
                {hint}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );

  const codePanel = (
    <Card padding="md" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Chip variant="neutral" mono size="sm">
            {t('exercise.languageLabel', { lang: getLanguageLabel(exercise.language) })}
          </Chip>
          <Chip variant="ice" size="sm">
            {t('exercise.submissionCount', {
              used: exercise.submissionsUsed,
              max: exercise.maxSubmissions,
            })}
          </Chip>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => setResetOpen(true)}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('exercise.resetBtn')}</span>
          </Button>
          <Button
            size="sm"
            variant="secondary"
            loading={runMutation.isPending}
            onClick={() => runMutation.mutate()}
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{runMutation.isPending ? t('exercise.running') : t('exercise.runBtn')}</span>
          </Button>
          <Button
            size="sm"
            shimmer={!submitDisabled}
            disabled={submitDisabled}
            loading={submitMutation.isPending}
            onClick={() => submitMutation.mutate()}
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {submitMutation.isPending ? t('exercise.submitting') : t('exercise.submitBtn')}
            </span>
          </Button>
        </div>
      </div>

      <CodeEditor
        value={code}
        onChange={handleCodeChange}
        language={exercise.language}
        minHeight="280px"
        ariaLabel={exercise.title}
      />

      <Textarea
        label={t('exercise.stdinLabel')}
        placeholder={t('exercise.stdinPlaceholder')}
        value={stdin}
        onChange={(e) => setStdin(e.target.value)}
        rows={2}
      />
    </Card>
  );

  const outputPanel = (
    <div className="space-y-4">
      {/* Runner Error */}
      {runnerError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-surface)] p-4 text-xs font-bold text-[var(--danger-ink)]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{runnerError}</span>
        </div>
      )}

      {/* Submit Feedback Banner */}
      {submitResult &&
        (() => {
          const submissionPassed = submitResult.passedTests === submitResult.totalTests;
          return (
            <Card
              padding="md"
              variant="default"
              className={cn(
                'space-y-2 border-2',
                submissionPassed
                  ? 'border-[var(--success-border)] bg-[var(--success-surface)]/40'
                  : 'border-[var(--warning-border)] bg-[var(--warning-surface)]/30',
              )}
            >
              {submissionPassed ? (
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-[var(--success-ink)]"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h3 className="text-sm font-extrabold text-[var(--success-ink)]">
                      {t('exercise.solvedTitle')}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {t('exercise.solvedDesc', {
                        passed: submitResult.passedTests,
                        total: submitResult.totalTests,
                      })}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-[var(--warning-ink)]">
                      {t('exercise.needsFixingTitle', {
                        passed: submitResult.passedTests,
                        total: submitResult.totalTests,
                      })}
                    </h3>
                    <Chip variant="neutral" size="sm">
                      {t('exercise.submissionsLeft', { count: submitResult.attemptsRemaining })}
                    </Chip>
                  </div>
                  {submitResult.flaggedLine && (
                    <Chip variant="danger" size="sm">
                      {t('exercise.flaggedLine', { line: submitResult.flaggedLine })}
                    </Chip>
                  )}
                  {submitResult.errorExplanation && (
                    <p className="text-xs text-[var(--text)]">{submitResult.errorExplanation}</p>
                  )}
                </div>
              )}
            </Card>
          );
        })()}

      {/* Attempted (5/5 exhausted) + Unlocked Solution */}
      {isAttemptedExhausted && unlockedSolutionCode && (
        <Card padding="md" className="space-y-3 border-[var(--warning-border)]">
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold text-[var(--warning-ink)]">
              {t('exercise.attemptedTitle')}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">{t('exercise.attemptedDesc')}</p>
          </div>
          <Button size="sm" variant="secondary" onClick={() => setSolutionOpen((o) => !o)}>
            <ChevronDown
              className={cn('h-4 w-4 transition-transform', solutionOpen && 'rotate-180')}
              aria-hidden="true"
            />
            <span>{solutionOpen ? t('exercise.hideSolution') : t('exercise.viewSolution')}</span>
          </Button>
          {solutionOpen && (
            <CodeEditor
              value={unlockedSolutionCode}
              readOnly
              language={exercise.language}
              minHeight="160px"
            />
          )}
        </Card>
      )}

      {/* Console Run Output */}
      <Card padding="md" variant="bezel" className="space-y-2" dir="ltr">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted-on-bezel)] font-mono">
          <span>{t('exercise.outputTitle')}</span>
          {runResult && <span>{runResult.timeMs} ms</span>}
        </div>
        <pre className="min-h-[72px] whitespace-pre-wrap font-mono text-xs text-[var(--ice-halo)]">
          {runResult
            ? runResult.stderr || runResult.stdout
            : submitResult
              ? submitResult.visibleResults
                  .map((vr, i) =>
                    t(vr.passed ? 'exercise.testPassLine' : 'exercise.testFailLine', {
                      num: i + 1,
                      output: vr.actualOutput,
                    }),
                  )
                  .join('\n')
              : t('exercise.consolePlaceholder')}
        </pre>
      </Card>

      {/* AI Code Review Card */}
      {shouldShowReview && (
        <Card padding="md" className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
            <h3 className="text-sm font-extrabold text-[var(--text)]">
              {t('exercise.aiReviewTitle')}
            </h3>
          </div>

          {reviewQuery.isLoading ? (
            <Skeleton className="h-14 w-full" />
          ) : reviewQuery.data?.status === 'pending' ? (
            <p className="text-xs text-[var(--text-muted)]">{t('exercise.aiReviewPending')}</p>
          ) : reviewQuery.data?.status === 'unavailable' || reviewQuery.isError ? (
            <p className="text-xs text-[var(--text-muted)]">{t('exercise.aiReviewUnavailable')}</p>
          ) : reviewQuery.data ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-[var(--success-surface)]/45 p-3 space-y-1">
                <div className="font-extrabold text-[var(--success-ink)]">
                  {t('exercise.whatWentWell')}
                </div>
                <ul className="list-disc ps-4 space-y-1 text-[var(--text)]">
                  {reviewQuery.data.whatWentWell.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-[var(--ice-halo-surface)]/70 p-3 space-y-1">
                <div className="font-extrabold text-[var(--ice-halo-ink)]">
                  {t('exercise.howToImprove')}
                </div>
                <ul className="list-disc ps-4 space-y-1 text-[var(--text)]">
                  {reviewQuery.data.howToImprove.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
        </Card>
      )}

      {/* Submission History */}
      <Card padding="md" className="space-y-3">
        <h3 className="text-sm font-extrabold text-[var(--text)]">{t('exercise.historyTitle')}</h3>
        <Table
          caption={t('exercise.historyTitle')}
          columns={columns}
          data={submissionsQuery.data ?? []}
          loading={submissionsQuery.isLoading}
          keyExtractor={(r) => r.id}
          emptyTitle={t('exercise.historyEmpty')}
        />
      </Card>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Mobile Tabs */}
      <div className="lg:hidden">
        <Tabs
          ariaLabel={exercise.title}
          value={mobileTab}
          onChange={setMobileTab}
          items={[
            { value: 'problem', label: t('exercise.tabs.problem') },
            { value: 'code', label: t('exercise.tabs.code') },
            { value: 'output', label: t('exercise.tabs.output') },
          ]}
        />
      </div>

      {/* Desktop Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className={cn('lg:col-span-5', mobileTab !== 'problem' && 'hidden lg:block')}>
          {problemPanel}
        </div>
        <div className="lg:col-span-7 space-y-4">
          <div className={cn(mobileTab !== 'code' && 'hidden lg:block')}>{codePanel}</div>
          <div className={cn(mobileTab !== 'output' && 'hidden lg:block')}>{outputPanel}</div>
        </div>
      </div>

      {/* Reset Confirm Modal */}
      <ConfirmModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={confirmReset}
        title={t('exercise.resetConfirmTitle')}
        description={t('exercise.resetConfirmDesc')}
        confirmLabel={t('exercise.resetBtn')}
      />

      {/* View Submitted Code Modal */}
      <Modal
        open={Boolean(viewedSubmission)}
        onClose={() => setViewedSubmission(null)}
        title={t('exercise.attemptModalTitle', { num: viewedSubmission?.attemptNo ?? '' })}
        size="lg"
      >
        {viewedSubmission && (
          <CodeEditor
            value={viewedSubmission.sourceCode}
            readOnly
            language={exercise.language}
            minHeight="200px"
          />
        )}
      </Modal>
    </div>
  );
}

export function ExercisePage() {
  const { exerciseId = '' } = useParams();
  const gradeKey = useStudentGradeKey();
  const gradeScope = useAllowedGradeScope();

  const exerciseQuery = useQuery({
    queryKey: studentKeys.exercise(exerciseId, gradeKey),
    queryFn: () => studentApi.getExercise(exerciseId),
    enabled: Boolean(exerciseId),
    retry: false,
  });

  if (exerciseQuery.isLoading || (gradeScope.gradeTier && gradeScope.isLoading)) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5">
            <Skeleton variant="card" />
          </div>
          <div className="lg:col-span-7">
            <Skeleton variant="card" />
          </div>
        </div>
      </div>
    );
  }

  if (exerciseQuery.isError && isGradeRestrictedError(exerciseQuery.error)) {
    return <GradeRestrictedState />;
  }

  if (exerciseQuery.isError || !exerciseQuery.data) {
    return <ErrorState onRetry={() => void exerciseQuery.refetch()} />;
  }

  if (
    gradeScope.gradeTier &&
    gradeScope.isReady &&
    !gradeScope.lessonIds.has(exerciseQuery.data.lessonId)
  ) {
    return <GradeRestrictedState />;
  }

  return <ExerciseWorkspace key={`${exerciseQuery.data.id}`} exercise={exerciseQuery.data} />;
}
