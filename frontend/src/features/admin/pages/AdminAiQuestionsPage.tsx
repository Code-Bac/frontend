import { useMemo, useState } from 'react';
import { Check, Edit3, Send, Sparkles, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useToast } from '../../../app/providers/ToastProvider';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Input,
  Select,
  Skeleton,
  Textarea,
} from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { pickLocalized } from '../../../lib/utils/format';
import type { DifficultyLevel } from '../../student/types';
import { QuestionOptionsEditor } from '../components/QuestionOptionsEditor';
import {
  useAdminReferencesQuery,
  useAiDraftsQuery,
  useDiscardAiDraftMutation,
  useGenerateAiDraftsMutation,
  useSubmitAiDraftMutation,
} from '../hooks/useAdminQueries';
import type { AiDraftQuestionItem } from '../types';

export function AdminAiQuestionsPage() {
  const { t, i18n } = useTranslation('admin');
  const { pushToast } = useToast();

  const refsQuery = useAdminReferencesQuery();
  const draftsQuery = useAiDraftsQuery();
  const generateMutation = useGenerateAiDraftsMutation();
  const submitMutation = useSubmitAiDraftMutation();
  const discardMutation = useDiscardAiDraftMutation();

  const lessons = refsQuery.data?.lessons ?? [];
  const [selectedLessonId, setSelectedLessonId] = useState('');
  const [count, setCount] = useState(2);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Medium');
  const [focusTopic, setFocusTopic] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedDrafts, setEditedDrafts] = useState<Record<string, AiDraftQuestionItem>>({});
  const [draftErrors, setDraftErrors] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'submitted'>('all');

  const effectiveLessonId = selectedLessonId || lessons[0]?.id || '';
  const allDrafts = draftsQuery.data ?? [];

  const { draftCount, submittedCount, visibleDrafts } = useMemo(() => {
    const dCount = allDrafts.filter((d) => d.status === 'Draft').length;
    const sCount = allDrafts.filter((d) => d.status === 'Submitted').length;
    const visible =
      statusFilter === 'all'
        ? allDrafts
        : allDrafts.filter((d) =>
            statusFilter === 'draft' ? d.status === 'Draft' : d.status === 'Submitted',
          );
    return { draftCount: dCount, submittedCount: sCount, visibleDrafts: visible };
  }, [allDrafts, statusFilter]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveLessonId) return;
    try {
      const created = await generateMutation.mutateAsync({
        lessonId: effectiveLessonId,
        count: Math.min(10, Math.max(1, count || 1)),
        difficulty,
        focusTopic: focusTopic.trim() || undefined,
      });
      pushToast({
        tone: 'success',
        title: t('aiQuestions.generatedToast', { count: created.length }),
      });
      setFocusTopic('');
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const getDraftState = (draft: AiDraftQuestionItem): AiDraftQuestionItem =>
    editedDrafts[draft.id] ?? draft;

  const updateLocalDraft = (draft: AiDraftQuestionItem, patch: Partial<AiDraftQuestionItem>) => {
    setEditedDrafts((prev) => ({
      ...prev,
      [draft.id]: { ...getDraftState(draft), ...patch },
    }));
    if (draftErrors[draft.id]) {
      setDraftErrors((prev) => {
        const next = { ...prev };
        delete next[draft.id];
        return next;
      });
    }
  };

  const handleSubmitDraft = async (draft: AiDraftQuestionItem) => {
    const current = getDraftState(draft);
    const validOpts = current.options.filter((o) => o.optionText.trim().length > 0);
    if (
      !current.questionText.trim() ||
      validOpts.length < 2 ||
      validOpts.filter((o) => o.isCorrect).length !== 1
    ) {
      setDraftErrors((prev) => ({ ...prev, [draft.id]: t('aiQuestions.validationDraft') }));
      return;
    }

    try {
      await submitMutation.mutateAsync({
        draftId: draft.id,
        payload: {
          questionText: current.questionText.trim(),
          explanation: current.explanation.trim(),
          textbookReference: current.textbookReference.trim(),
          options: validOpts.map((o) => ({
            optionText: o.optionText.trim(),
            isCorrect: o.isCorrect,
          })),
        },
      });
      pushToast({ tone: 'success', title: t('aiQuestions.submittedToast') });
      setEditingId((prev) => (prev === draft.id ? null : prev));
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const handleDiscard = async (draftId: string) => {
    try {
      await discardMutation.mutateAsync(draftId);
      pushToast({ tone: 'info', title: t('aiQuestions.discardedToast') });
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  if (draftsQuery.isLoading || refsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton variant="card" />
        <Skeleton variant="card" />
      </div>
    );
  }

  if (draftsQuery.isError || refsQuery.isError) {
    return (
      <ErrorState
        onRetry={() => {
          void draftsQuery.refetch();
          void refsQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
          {t('aiQuestions.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{t('aiQuestions.subtitle')}</p>
      </div>

      {/* Generator Panel */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-[var(--text)]">
            {t('aiQuestions.generatorTitle')}
          </h2>
        </div>

        <form
          onSubmit={(e) => void handleGenerate(e)}
          className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
        >
          <div className="sm:col-span-5">
            <Select
              label={t('aiQuestions.lessonLabel')}
              value={effectiveLessonId}
              onChange={(e) => setSelectedLessonId(e.target.value)}
              options={lessons.map((l) => ({
                value: l.id,
                label: pickLocalized(l.title, l.titleAr, i18n.language),
              }))}
            />
          </div>
          <div className="sm:col-span-2">
            <Input
              label={t('aiQuestions.countLabel')}
              type="number"
              min={1}
              max={10}
              value={count <= 0 ? '' : count}
              onChange={(e) => {
                const raw = e.target.value;
                if (raw === '') setCount(0);
                else setCount(Math.min(10, Math.max(1, Number.parseInt(raw, 10) || 1)));
              }}
            />
          </div>
          <div className="sm:col-span-2">
            <Select
              label={t('aiQuestions.difficultyLabel')}
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
              options={[
                { value: 'Easy', label: t('difficulties.Easy') },
                { value: 'Medium', label: t('difficulties.Medium') },
                { value: 'Hard', label: t('difficulties.Hard') },
              ]}
            />
          </div>
          <div className="sm:col-span-3">
            <Button
              type="submit"
              fullWidth
              disabled={!effectiveLessonId}
              loading={generateMutation.isPending}
              leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
            >
              {t('aiQuestions.generateButton')}
            </Button>
          </div>
          <div className="sm:col-span-12">
            <Input
              label={t('aiQuestions.focusLabel')}
              placeholder={t('aiQuestions.focusPlaceholder')}
              value={focusTopic}
              onChange={(e) => setFocusTopic(e.target.value)}
            />
          </div>
        </form>
      </Card>

      {/* Draft Status Filter Pills */}
      {allDrafts.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: 'all', count: allDrafts.length },
              { key: 'draft', count: draftCount },
              { key: 'submitted', count: submittedCount },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={statusFilter === item.key}
              onClick={() => setStatusFilter(item.key)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                statusFilter === item.key
                  ? 'bg-[var(--bezel)] text-[var(--text-on-bezel)]'
                  : 'bg-[var(--surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
              )}
            >
              {t(`aiQuestions.filters.${item.key}`, { count: item.count })}
            </button>
          ))}
        </div>
      )}

      {/* Draft Cards */}
      {visibleDrafts.length === 0 ? (
        <EmptyState title={t('aiQuestions.emptyTitle')} description={t('aiQuestions.emptyDesc')} />
      ) : (
        <div className="space-y-4">
          {visibleDrafts.map((raw) => {
            const draft = getDraftState(raw);
            const isEditing = editingId === draft.id;
            const isDraft = draft.status === 'Draft';
            const isSubmitted = draft.status === 'Submitted';

            return (
              <Card key={draft.id} padding="lg" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip variant="lavender" size="sm">
                      {t('aiQuestions.curriculumBoundedBadge')}
                    </Chip>
                    <Chip variant="neutral" size="sm">
                      {draft.lessonTitle}
                    </Chip>
                    <Chip variant="ice" size="sm">
                      {t(`difficulties.${draft.difficulty}`)} ·{' '}
                      {t(`questionTypes.${draft.questionType}`)}
                    </Chip>
                    <Chip variant={isSubmitted ? 'success' : 'butter'} size="sm">
                      {t(`status.${draft.status}`)}
                    </Chip>
                  </div>

                  {isDraft ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={<Edit3 className="h-3.5 w-3.5" aria-hidden="true" />}
                        onClick={() => setEditingId(isEditing ? null : draft.id)}
                      >
                        {isEditing ? t('aiQuestions.saveDraftEdit') : t('aiQuestions.editDraft')}
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={discardMutation.isPending}
                        leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                        onClick={() => void handleDiscard(draft.id)}
                      >
                        {t('aiQuestions.discard')}
                      </Button>
                      <Button
                        size="sm"
                        loading={submitMutation.isPending}
                        leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
                        onClick={() => void handleSubmitDraft(raw)}
                      >
                        {t('aiQuestions.submitRevision')}
                      </Button>
                    </div>
                  ) : (
                    isSubmitted &&
                    draft.submittedRevisionId && (
                      <Link
                        to={`/admin/revisions/${draft.submittedRevisionId}`}
                        className="text-xs font-bold text-[var(--brand-teal)] hover:underline"
                      >
                        {t('aiQuestions.submittedLink')}
                      </Link>
                    )
                  )}
                </div>

                {draftErrors[draft.id] && (
                  <p className="text-xs font-bold text-[var(--danger-ink)]">
                    {draftErrors[draft.id]}
                  </p>
                )}

                {isEditing && isDraft ? (
                  <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
                    <Textarea
                      label={t('editor.fields.questionText')}
                      rows={2}
                      value={draft.questionText}
                      onChange={(e) => updateLocalDraft(raw, { questionText: e.target.value })}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Input
                        label={t('editor.fields.textbookReference')}
                        value={draft.textbookReference}
                        onChange={(e) =>
                          updateLocalDraft(raw, { textbookReference: e.target.value })
                        }
                      />
                      <Input
                        label={t('editor.fields.explanation')}
                        value={draft.explanation}
                        onChange={(e) => updateLocalDraft(raw, { explanation: e.target.value })}
                      />
                    </div>
                    <QuestionOptionsEditor
                      options={draft.options}
                      allowAddRemove={draft.questionType === 'MultipleChoice'}
                      onChange={(nextOpts) =>
                        updateLocalDraft(raw, {
                          options: nextOpts.map((o) => ({
                            optionText: o.optionText,
                            isCorrect: o.isCorrect,
                          })),
                        })
                      }
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-base font-extrabold text-[var(--text)]">
                      {draft.questionText}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {draft.options.map((opt, idx) => (
                        <div
                          key={idx}
                          className={cn(
                            'flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs font-bold',
                            opt.isCorrect
                              ? 'border-[var(--success-border)] bg-[var(--success-surface)] text-[var(--success-ink)]'
                              : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]',
                          )}
                        >
                          <span className="font-mono text-[11px] opacity-80">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          {opt.isCorrect && <Check className="h-3.5 w-3.5 shrink-0" />}
                          <span>{opt.optionText}</span>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      <span className="font-bold text-[var(--text)]">
                        {t('editor.fields.explanation')}:
                      </span>{' '}
                      {draft.explanation}{' '}
                      <span className="font-mono text-[var(--text-muted)]">
                        ({draft.textbookReference})
                      </span>
                    </p>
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
