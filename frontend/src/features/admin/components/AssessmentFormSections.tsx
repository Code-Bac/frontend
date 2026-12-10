import { lazy, Suspense, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Checkbox,
  Chip,
  Input,
  Select,
  Skeleton,
  Switch,
  Textarea,
} from '../../../components/ui';
import type { DifficultyLevel, QuestionType, ScorePolicy } from '../../student/types';
import type {
  AdminReferenceOptions,
  ExerciseContentData,
  MockExamContentData,
  QuestionContentData,
  QuizContentData,
} from '../types';
import { MarkdownEditorField } from './MarkdownEditorField';
import { QuestionOptionsEditor } from './QuestionOptionsEditor';

const LazyCodeEditor = lazy(() =>
  import('../../../components/ui/CodeEditor').then((m) => ({ default: m.CodeEditor })),
);

function parseNullableIntInput(raw: string): number {
  if (raw.trim() === '') return 0;
  const parsed = Number.parseInt(raw, 10);
  return Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
}

export function QuestionFormFields({
  value: d,
  onChange,
  refs,
  errors,
}: {
  value: QuestionContentData;
  onChange: (next: QuestionContentData) => void;
  refs: AdminReferenceOptions;
  errors: Record<string, string>;
}) {
  const { t } = useTranslation('admin');
  const set = (patch: Partial<QuestionContentData>) => onChange({ ...d, ...patch });
  const lessonOptions = refs.lessons.map((l) => ({ value: l.id, label: l.title }));

  const handleTypeChange = (nextType: QuestionType) => {
    if (nextType === 'TrueFalse') {
      set({
        questionType: 'TrueFalse',
        options: [
          { optionText: 'True', isCorrect: true },
          { optionText: 'False', isCorrect: false },
        ],
      });
    } else {
      set({ questionType: 'MultipleChoice' });
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Select
          label={t('editor.fields.lessonId')}
          value={d.lessonId}
          error={errors.lessonId}
          options={lessonOptions}
          onChange={(e) => set({ lessonId: e.target.value })}
        />
        <Select
          label={t('editor.fields.questionType')}
          value={d.questionType}
          options={[
            { value: 'MultipleChoice', label: t('questionTypes.MultipleChoice') },
            { value: 'TrueFalse', label: t('questionTypes.TrueFalse') },
          ]}
          onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
        />
        <Select
          label={t('editor.fields.difficulty')}
          value={d.difficulty}
          options={[
            { value: 'Easy', label: t('difficulties.Easy') },
            { value: 'Medium', label: t('difficulties.Medium') },
            { value: 'Hard', label: t('difficulties.Hard') },
          ]}
          onChange={(e) => set({ difficulty: e.target.value as DifficultyLevel })}
        />
      </div>

      <Textarea
        label={t('editor.fields.questionText')}
        required
        rows={3}
        value={d.questionText}
        error={errors.questionText}
        onChange={(e) => set({ questionText: e.target.value })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={t('editor.fields.textbookReference')}
          value={d.textbookReference}
          onChange={(e) => set({ textbookReference: e.target.value })}
        />
        <Input
          label={t('editor.fields.explanation')}
          value={d.explanation}
          onChange={(e) => set({ explanation: e.target.value })}
        />
      </div>

      <QuestionOptionsEditor
        options={d.options}
        allowAddRemove={d.questionType === 'MultipleChoice'}
        error={errors.options}
        onChange={(options) => set({ options })}
      />
    </div>
  );
}

export function ExerciseFormFields({
  value: d,
  onChange,
  refs,
  errors,
}: {
  value: ExerciseContentData;
  onChange: (next: ExerciseContentData) => void;
  refs: AdminReferenceOptions;
  errors: Record<string, string>;
}) {
  const { t } = useTranslation('admin');
  const set = (patch: Partial<ExerciseContentData>) => onChange({ ...d, ...patch });
  const lessonOptions = refs.lessons.map((l) => ({ value: l.id, label: l.title }));

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-muted)]">
        {t('editor.fields.noLanguageNotice')}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Select
          label={t('editor.fields.lessonId')}
          value={d.lessonId}
          error={errors.lessonId}
          options={lessonOptions}
          onChange={(e) => set({ lessonId: e.target.value })}
        />
        <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={t('editor.fields.title')}
            required
            value={d.title}
            error={errors.title}
            onChange={(e) => set({ title: e.target.value })}
          />
          <Select
            label={t('editor.fields.difficulty')}
            value={d.difficulty}
            options={[
              { value: 'Easy', label: t('difficulties.Easy') },
              { value: 'Medium', label: t('difficulties.Medium') },
              { value: 'Hard', label: t('difficulties.Hard') },
            ]}
            onChange={(e) => set({ difficulty: e.target.value as DifficultyLevel })}
          />
        </div>
      </div>

      <MarkdownEditorField
        label={t('editor.fields.exerciseDescription')}
        required
        value={d.description}
        error={errors.description}
        rows={6}
        onChange={(next) => set({ description: next })}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <span className="text-sm font-bold text-[var(--text)]">
            {t('editor.fields.starterCode')}
          </span>
          <Suspense fallback={<Skeleton className="h-44 w-full" />}>
            <LazyCodeEditor
              value={d.starterCode}
              language="python"
              minHeight="170px"
              ariaLabel={t('editor.fields.starterCode')}
              onChange={(next) => set({ starterCode: next })}
            />
          </Suspense>
          {errors.starterCode && (
            <p className="text-xs font-bold text-[var(--danger-ink)]">{errors.starterCode}</p>
          )}
        </div>

        <div className="space-y-2">
          <span className="text-sm font-bold text-[var(--text)]">
            {t('editor.fields.solutionCode')}
          </span>
          <Suspense fallback={<Skeleton className="h-44 w-full" />}>
            <LazyCodeEditor
              value={d.solutionCode}
              language="python"
              minHeight="170px"
              ariaLabel={t('editor.fields.solutionCode')}
              onChange={(next) => set({ solutionCode: next })}
            />
          </Suspense>
        </div>
      </div>

      {/* Test cases */}
      <div className="space-y-3 rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-[var(--text)]">
            {t('editor.fields.testCases')}
          </span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() =>
              set({
                testCases: [...d.testCases, { input: '', expectedOutput: '', isHidden: false }],
              })
            }
          >
            {t('editor.fields.addTestCase')}
          </Button>
        </div>

        {d.testCases.map((tc, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3"
          >
            <div className="sm:col-span-4">
              <Input
                label={t('editor.fields.input')}
                dir="ltr"
                value={tc.input}
                onChange={(e) =>
                  set({
                    testCases: d.testCases.map((x, xIdx) =>
                      xIdx === idx ? { ...x, input: e.target.value } : x,
                    ),
                  })
                }
              />
            </div>
            <div className="sm:col-span-4">
              <Input
                label={t('editor.fields.expectedOutput')}
                dir="ltr"
                value={tc.expectedOutput}
                onChange={(e) =>
                  set({
                    testCases: d.testCases.map((x, xIdx) =>
                      xIdx === idx ? { ...x, expectedOutput: e.target.value } : x,
                    ),
                  })
                }
              />
            </div>
            <div className="sm:col-span-3 flex items-center justify-between gap-2 pb-1">
              <Switch
                checked={tc.isHidden}
                label={t('editor.fields.hiddenTestCase')}
                onCheckedChange={(nextHidden) =>
                  set({
                    testCases: d.testCases.map((x, xIdx) =>
                      xIdx === idx ? { ...x, isHidden: nextHidden } : x,
                    ),
                  })
                }
              />
              {d.testCases.length > 1 && (
                <button
                  type="button"
                  aria-label={`${t('common.delete')} ${idx + 1}`}
                  onClick={() => set({ testCases: d.testCases.filter((_, xIdx) => xIdx !== idx) })}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--danger-ink)] hover:bg-[var(--danger-surface)] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        ))}
        {errors.testCases && (
          <p className="text-xs font-bold text-[var(--danger-ink)]">{errors.testCases}</p>
        )}
      </div>

      {/* Progressive Hints (max 2) */}
      <div className="space-y-3 rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
        <span className="text-sm font-bold text-[var(--text)]">{t('editor.fields.hints')}</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[0, 1].map((idx) => (
            <Input
              key={idx}
              label={t('editor.fields.hintLabel', { index: idx + 1 })}
              value={d.hints[idx] ?? ''}
              onChange={(e) => {
                const nextHints = [d.hints[0] ?? '', d.hints[1] ?? ''];
                nextHints[idx] = e.target.value;
                set({ hints: nextHints });
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function AssessmentFormFields({
  kind,
  value,
  onChange,
  refs,
  errors,
}: {
  kind: 'quizzes' | 'mock-exams';
  value: QuizContentData | MockExamContentData;
  onChange: (next: QuizContentData | MockExamContentData) => void;
  refs: AdminReferenceOptions;
  errors: Record<string, string>;
}) {
  const { t } = useTranslation('admin');
  const [questionFilter, setQuestionFilter] = useState('');

  const isQuiz = kind === 'quizzes';
  const qData = value as QuizContentData;
  const mData = value as MockExamContentData;
  const lessonOptions = refs.lessons.map((l) => ({ value: l.id, label: l.title }));

  const filteredQuestions = refs.questions.filter(
    (q) =>
      !questionFilter.trim() ||
      q.questionText.toLowerCase().includes(questionFilter.toLowerCase()) ||
      q.lessonTitle.toLowerCase().includes(questionFilter.toLowerCase()),
  );

  const toggleQ = (id: string) => {
    const next = value.questionIds.includes(id)
      ? value.questionIds.filter((x) => x !== id)
      : [...value.questionIds, id];
    onChange({ ...value, questionIds: next });
  };

  const isUnlimited = value.maxAttempts === null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {isQuiz ? (
          <Select
            label={t('editor.fields.lessonId')}
            value={qData.lessonId}
            error={errors.lessonId}
            options={lessonOptions}
            onChange={(e) => onChange({ ...qData, lessonId: e.target.value })}
          />
        ) : (
          <Input
            label={t('editor.fields.durationMinutes')}
            type="number"
            min={1}
            value={mData.durationMinutes <= 0 ? '' : mData.durationMinutes}
            error={errors.durationMinutes}
            onChange={(e) =>
              onChange({ ...mData, durationMinutes: parseNullableIntInput(e.target.value) })
            }
          />
        )}

        <Input
          label={t('editor.fields.title')}
          required
          value={value.title}
          error={errors.title}
          onChange={(e) => onChange({ ...value, title: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
        <div className="space-y-2">
          <Input
            label={t('editor.fields.maxAttempts')}
            type="number"
            min={1}
            disabled={isUnlimited}
            value={isUnlimited || (value.maxAttempts ?? 0) <= 0 ? '' : String(value.maxAttempts)}
            error={errors.maxAttempts}
            onChange={(e) =>
              onChange({ ...value, maxAttempts: parseNullableIntInput(e.target.value) })
            }
          />
          <Checkbox
            checked={isUnlimited}
            label={t('editor.fields.unlimitedAttempts')}
            onChange={(checked) => onChange({ ...value, maxAttempts: checked ? null : 3 })}
          />
        </div>

        <Select
          label={t('editor.fields.scorePolicy')}
          value={value.scorePolicy}
          options={[
            { value: 'Highest', label: t('editor.fields.scorePolicies.Highest') },
            { value: 'Latest', label: t('editor.fields.scorePolicies.Latest') },
          ]}
          onChange={(e) => onChange({ ...value, scorePolicy: e.target.value as ScorePolicy })}
        />
      </div>

      {/* Question picker */}
      <div className="space-y-3 rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-[var(--text)]">
            {t('editor.fields.selectedQuestions', { count: value.questionIds.length })}
          </span>
          <div className="w-full sm:w-64">
            <Input
              aria-label={t('common.search')}
              placeholder={t('common.search')}
              startIcon={<Search className="h-3.5 w-3.5" aria-hidden="true" />}
              value={questionFilter}
              onChange={(e) => setQuestionFilter(e.target.value)}
            />
          </div>
        </div>

        <div className="max-h-60 overflow-y-auto space-y-2 pe-1">
          {filteredQuestions.map((q) => {
            const checked = value.questionIds.includes(q.id);
            return (
              <div
                key={q.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-2.5"
              >
                <Checkbox checked={checked} label={q.questionText} onChange={() => toggleQ(q.id)} />
                <Chip variant="neutral" size="sm" className="shrink-0">
                  {t(`difficulties.${q.difficulty}`)}
                </Chip>
              </div>
            );
          })}
        </div>
        {errors.questionIds && (
          <p className="text-xs font-bold text-[var(--danger-ink)]">{errors.questionIds}</p>
        )}
      </div>
    </div>
  );
}
