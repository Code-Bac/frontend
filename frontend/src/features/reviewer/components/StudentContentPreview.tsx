import { lazy, Suspense } from 'react';
import { BookOpen, CheckCircle2, ClipboardList, Code2, Eye, Lightbulb, Video } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Chip, Skeleton } from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import type {
  AdminContentDataMap,
  AdminContentType,
  ExerciseContentData,
  GlossaryContentData,
  LessonContentData,
  MockExamContentData,
  QuestionContentData,
  QuizContentData,
  SummaryContentData,
} from '../../admin/types';
import { isRecord } from './RevisionDiffValue';

const LazyMarkdownContent = lazy(() =>
  import('../../../components/ui/MarkdownContent').then((m) => ({ default: m.MarkdownContent })),
);

export function StudentContentPreview({
  contentType,
  contentData,
}: {
  contentType: AdminContentType;
  contentData: AdminContentDataMap[AdminContentType];
}) {
  const { t } = useTranslation('reviewer');
  const { t: tAdmin } = useTranslation('admin');

  if (!isRecord(contentData)) return null;

  const renderBody = () => {
    switch (contentType) {
      case 'questions': {
        const q = contentData as unknown as QuestionContentData;
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Chip variant="lavender" size="sm">
                {t('detail.studentPreview.questionBadge')}
              </Chip>
              <Chip variant="ice" size="sm">
                {tAdmin(`difficulties.${q.difficulty}`, { defaultValue: q.difficulty })}
              </Chip>
              <Chip variant="neutral" size="sm">
                {tAdmin(`questionTypes.${q.questionType}`, { defaultValue: q.questionType })}
              </Chip>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 text-sm sm:text-base font-bold text-[var(--text)]">
              <Suspense fallback={<Skeleton className="h-8 w-full" />}>
                <LazyMarkdownContent content={q.questionText || ''} />
              </Suspense>
            </div>

            <div className="space-y-2">
              {(q.options ?? []).map((opt, idx) => (
                <div
                  key={opt.id ?? `${idx}-${opt.optionText}`}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-sm',
                    opt.isCorrect
                      ? 'border-[var(--success-border)] bg-[var(--success-surface)] text-[var(--success-ink)] font-bold'
                      : 'border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text)]',
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {opt.isCorrect && (
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span className="break-words">{opt.optionText}</span>
                  </div>
                  {opt.isCorrect && (
                    <Chip variant="success" size="sm">
                      {t('detail.studentPreview.correctAnswerTag')}
                    </Chip>
                  )}
                </div>
              ))}
            </div>

            {(q.explanation || q.textbookReference) && (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5 space-y-1.5 text-xs">
                {q.explanation && (
                  <p className="text-[var(--text-secondary)]">
                    <strong className="font-extrabold text-[var(--text)]">
                      {t('detail.studentPreview.explanationLabel')}:
                    </strong>{' '}
                    {q.explanation}
                  </p>
                )}
                {q.textbookReference && (
                  <p className="text-[var(--text-muted)]">
                    <strong className="font-bold">
                      {t('detail.studentPreview.textbookRefLabel')}:
                    </strong>{' '}
                    {q.textbookReference}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      }

      case 'quizzes':
      case 'mock-exams': {
        const isMock = contentType === 'mock-exams';
        const data = contentData as unknown as QuizContentData & Partial<MockExamContentData>;
        const qCount = data.questionIds?.length ?? 0;
        return (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Chip variant={isMock ? 'lavender' : 'ice'} size="sm">
                <ClipboardList className="h-3 w-3 me-1 inline" aria-hidden="true" />
                {isMock
                  ? t('detail.studentPreview.mockExamBadge')
                  : t('detail.studentPreview.quizBadge')}
              </Chip>
              <Chip variant="teal" size="sm">
                {t('detail.studentPreview.questionsCount', { count: qCount })}
              </Chip>
              {isMock && Boolean(data.durationMinutes) && (
                <Chip variant="butter" size="sm">
                  {t('detail.studentPreview.durationLabel', { count: data.durationMinutes })}
                </Chip>
              )}
            </div>
            <p className="text-base font-extrabold text-[var(--text)]">{data.title}</p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
              <span>
                {data.maxAttempts
                  ? t('detail.studentPreview.attemptsLabel', { count: data.maxAttempts })
                  : t('detail.studentPreview.unlimitedAttempts')}
              </span>
              <span>·</span>
              <span>
                {t('detail.studentPreview.scorePolicyLabel', {
                  policy: tAdmin(`editor.fields.scorePolicies.${data.scorePolicy}`, {
                    defaultValue: data.scorePolicy,
                  }),
                })}
              </span>
            </div>
          </div>
        );
      }

      case 'exercises': {
        const ex = contentData as unknown as ExerciseContentData;
        const visibleTests = (ex.testCases ?? []).filter((tc) => !tc.isHidden).length;
        const hiddenTests = (ex.testCases ?? []).filter((tc) => tc.isHidden).length;
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Chip variant="teal" size="sm">
                <Code2 className="h-3 w-3 me-1 inline" aria-hidden="true" />
                {t('detail.studentPreview.exerciseBadge')}
              </Chip>
              <Chip variant="ice" size="sm">
                {tAdmin(`difficulties.${ex.difficulty}`, { defaultValue: ex.difficulty })}
              </Chip>
              <Chip variant="neutral" size="sm">
                {t('detail.studentPreview.testCasesCount', {
                  visible: visibleTests,
                  hidden: hiddenTests,
                })}
              </Chip>
              {(ex.hints?.length ?? 0) > 0 && (
                <Chip variant="butter" size="sm">
                  <Lightbulb className="h-3 w-3 me-1 inline" aria-hidden="true" />
                  {t('detail.studentPreview.hintsCount', { count: ex.hints.length })}
                </Chip>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
              <Suspense fallback={<Skeleton className="h-16 w-full" />}>
                <LazyMarkdownContent content={ex.description || ''} />
              </Suspense>
            </div>

            {ex.starterCode && (
              <div className="space-y-1.5">
                <div className="text-xs font-extrabold text-[var(--text-muted)]">
                  {t('detail.studentPreview.starterCodeLabel')}
                </div>
                <pre
                  dir="ltr"
                  className="overflow-x-auto rounded-2xl border border-[var(--bezel-border)] bg-[var(--bezel-console)] p-3.5 font-mono text-xs text-[var(--ice-halo)]"
                >
                  {ex.starterCode}
                </pre>
              </div>
            )}
          </div>
        );
      }

      case 'glossary': {
        const g = contentData as unknown as GlossaryContentData;
        return (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 space-y-3">
            <Chip variant="lavender" size="sm">
              {t('detail.studentPreview.glossaryBadge')}
            </Chip>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1" dir="ltr">
                <div className="text-lg font-extrabold font-mono text-[var(--text)]">
                  {g.termEn}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{g.definitionEn}</p>
              </div>
              <div className="space-y-1" dir="rtl">
                <div className="text-lg font-extrabold text-[var(--text)]">{g.termAr}</div>
                <p className="text-xs text-[var(--text-secondary)]">{g.definitionAr}</p>
              </div>
            </div>
          </div>
        );
      }

      case 'lessons':
      case 'summaries': {
        const l = contentData as unknown as Partial<LessonContentData> &
          Partial<SummaryContentData>;
        const md = typeof l.content === 'string' && l.content.trim() ? l.content : null;
        if (!md) return null;
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Chip variant="ice" size="sm">
                <BookOpen className="h-3 w-3 me-1 inline" aria-hidden="true" />
                {t('detail.studentPreview.lessonBadge')}
              </Chip>
              {Boolean(l.estimatedDuration) && (
                <Chip variant="neutral" size="sm">
                  {t('detail.studentPreview.durationLabel', { count: l.estimatedDuration })}
                </Chip>
              )}
              {l.youtubeUrl && l.youtubeUrl.trim() && (
                <Chip variant="butter" size="sm">
                  <Video className="h-3 w-3 me-1 inline" aria-hidden="true" />
                  {t('detail.studentPreview.videoAttached')}
                </Chip>
              )}
              {l.textbookReference && (
                <span className="text-xs text-[var(--text-muted)]">{l.textbookReference}</span>
              )}
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
              <Suspense fallback={<Skeleton className="h-24 w-full" />}>
                <LazyMarkdownContent content={md} />
              </Suspense>
            </div>
          </div>
        );
      }

      default: {
        const rec = contentData as unknown as Record<string, unknown>;
        const md =
          typeof rec.content === 'string' && rec.content.trim()
            ? rec.content
            : typeof rec.description === 'string' && rec.description.trim()
              ? rec.description
              : null;
        if (!md) return null;
        return (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4">
            <Suspense fallback={<Skeleton className="h-20 w-full" />}>
              <LazyMarkdownContent content={md} />
            </Suspense>
          </div>
        );
      }
    }
  };

  const body = renderBody();
  if (!body) return null;

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 space-y-3">
      <div className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--text-muted)]">
        <Eye className="h-3.5 w-3.5 text-[var(--brand-teal)]" aria-hidden="true" />
        <span>{t('detail.studentPreview.title')}</span>
      </div>
      {body}
    </div>
  );
}
