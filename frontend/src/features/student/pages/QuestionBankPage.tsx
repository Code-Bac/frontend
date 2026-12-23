import { useState } from 'react';
import { CheckCircle2, HelpCircle, Search, XCircle } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../app/providers/ToastProvider';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
  Skeleton,
} from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { DifficultyChip } from '../components/StudentStatusChips';
import { studentApi } from '../api/studentApi';
import { studentKeys, useAllowedGradeScope, useStudentGradeKey } from '../hooks/useStudentQueries';
import type { QuestionBankCheckResponse } from '../types';

export function QuestionBankPage() {
  const { t, i18n } = useTranslation('student');
  const isAr = i18n.language.startsWith('ar');
  const gradeKey = useStudentGradeKey();
  const { pushToast } = useToast();

  const [search, setSearch] = useState('');
  const [unitId, setUnitId] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);

  const [selectedByQ, setSelectedByQ] = useState<Record<string, string>>({});
  const [checkedByQ, setCheckedByQ] = useState<Record<string, QuestionBankCheckResponse>>({});

  const gradeScope = useAllowedGradeScope();
  const { units } = gradeScope;
  const effectiveUnitId = unitId && units.some((u) => u.id === unitId) ? unitId : '';

  const filters = {
    search: search.trim() || undefined,
    unitId: effectiveUnitId || undefined,
    difficulty: difficulty || undefined,
    type: type || undefined,
    page,
    pageSize: 6,
  };

  const qbQuery = useQuery({
    queryKey: studentKeys.questionBank(filters, gradeKey),
    queryFn: () => studentApi.getQuestionBank(filters),
  });

  const checkMutation = useMutation({
    mutationFn: ({ questionId, optionId }: { questionId: string; optionId: string }) =>
      studentApi.checkQuestionAnswer(questionId, optionId),
    onSuccess: (res) => {
      setCheckedByQ((prev) => ({ ...prev, [res.questionId]: res }));
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const rawItems = qbQuery.data?.items ?? [];
  const items = gradeScope.gradeTier
    ? gradeScope.isReady
      ? rawItems.filter((q) => gradeScope.unitIds.has(q.unitId))
      : []
    : rawItems;
  const unitOptions = [
    { value: '', label: t('questionBank.allUnits') },
    ...units.map((u) => ({
      value: u.id,
      label: isAr ? u.titleAr : `Unit ${u.unitNumber}: ${u.title}`,
    })),
  ];

  const handleSelectOption = (questionId: string, optionId: string) => {
    setSelectedByQ((prev) => ({ ...prev, [questionId]: optionId }));
    // Clear stale feedback so switching to another answer does not display previous verdict
    setCheckedByQ((prev) => {
      if (!(questionId in prev)) return prev;
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
          {t('questionBank.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{t('questionBank.subtitle')}</p>
      </div>

      {/* Filters */}
      <Card padding="md" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Input
          placeholder={t('questionBank.searchPlaceholder')}
          aria-label={t('questionBank.searchPlaceholder')}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          startIcon={<Search className="h-4 w-4" />}
        />
        <Select
          aria-label={t('questionBank.allUnits')}
          value={effectiveUnitId}
          onChange={(e) => {
            setUnitId(e.target.value);
            setPage(1);
          }}
          options={unitOptions}
        />
        <Select
          aria-label={t('questionBank.allDifficulties')}
          value={difficulty}
          onChange={(e) => {
            setDifficulty(e.target.value);
            setPage(1);
          }}
          options={[
            { value: '', label: t('questionBank.allDifficulties') },
            { value: 'Easy', label: t('common.difficulty.Easy') },
            { value: 'Medium', label: t('common.difficulty.Medium') },
            { value: 'Hard', label: t('common.difficulty.Hard') },
          ]}
        />
        <Select
          aria-label={t('questionBank.allTypes')}
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setPage(1);
          }}
          options={[
            { value: '', label: t('questionBank.allTypes') },
            { value: 'MultipleChoice', label: t('common.questionType.MultipleChoice') },
            { value: 'TrueFalse', label: t('common.questionType.TrueFalse') },
          ]}
        />
      </Card>

      {qbQuery.isLoading || (gradeScope.gradeTier && gradeScope.isLoading) ? (
        <div className="space-y-4">
          <Skeleton variant="card" />
          <Skeleton variant="card" />
        </div>
      ) : qbQuery.isError ? (
        <ErrorState onRetry={() => void qbQuery.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="h-6 w-6" aria-hidden="true" />}
          title={t('questionBank.empty')}
        />
      ) : (
        <div className="space-y-4">
          {items.map((q) => {
            const chosenId = selectedByQ[q.id] || '';
            const feedback = checkedByQ[q.id];
            const isCheckingThis =
              checkMutation.isPending && checkMutation.variables?.questionId === q.id;
            return (
              <Card key={q.id} padding="md" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <DifficultyChip difficulty={q.difficulty} />
                    <Chip variant="neutral" size="sm">
                      {t(`common.questionType.${q.questionType}`)}
                    </Chip>
                    <Chip variant="ice" size="sm">
                      {q.lessonTitle}
                    </Chip>
                  </div>
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    {t('questionBank.textbookRef', { ref: q.textbookReference })}
                  </span>
                </div>

                <h2 className="text-base font-extrabold text-[var(--text)]">{q.questionText}</h2>

                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const selected = chosenId === opt.id;
                    const isCorrectOpt = feedback && opt.id === feedback.correctOptionId;
                    const isWrongChosen =
                      feedback && selected && opt.id !== feedback.correctOptionId;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectOption(q.id, opt.id)}
                        className={cn(
                          'flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-start text-sm font-semibold transition-all',
                          isCorrectOpt
                            ? 'border-[var(--success-border)] bg-[var(--success-surface)] text-[var(--success-ink)]'
                            : isWrongChosen
                              ? 'border-[var(--danger-border)] bg-[var(--danger-surface)] text-[var(--danger-ink)]'
                              : selected
                                ? 'border-2 border-[var(--brand-teal)] bg-[var(--ice-halo-surface)] text-[var(--text)]'
                                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--brand-teal)]',
                        )}
                      >
                        <span>{opt.optionText}</span>
                        {isCorrectOpt && (
                          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        )}
                        {isWrongChosen && (
                          <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Button
                    size="sm"
                    disabled={!chosenId || isCheckingThis}
                    loading={isCheckingThis}
                    onClick={() => checkMutation.mutate({ questionId: q.id, optionId: chosenId })}
                  >
                    {t('questionBank.checkAnswer')}
                  </Button>

                  {feedback && (
                    <Chip variant={feedback.correct ? 'success' : 'warning'} size="sm">
                      {feedback.correct
                        ? t('questionBank.correctBadge')
                        : t('questionBank.incorrectBadge')}
                    </Chip>
                  )}
                </div>

                {feedback && (
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 text-xs text-[var(--text-secondary)]">
                    <strong>{t('result.explanation')}:</strong> {feedback.explanation}
                  </div>
                )}
              </Card>
            );
          })}

          <Pagination
            page={qbQuery.data?.page ?? 1}
            pageSize={qbQuery.data?.pageSize ?? 6}
            totalCount={qbQuery.data?.totalCount ?? 0}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
