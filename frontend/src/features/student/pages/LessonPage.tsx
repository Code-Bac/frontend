import { lazy, Suspense, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Code2,
  ExternalLink,
  FileDown,
  FileQuestion,
  Lock,
  Sparkles,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import { Codo } from '../../../components/codo';
import {
  Button,
  Card,
  Chip,
  Drawer,
  ErrorState,
  Skeleton,
  Textarea,
} from '../../../components/ui';
import { MarkdownContent } from '../../../components/ui/MarkdownContent';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { getSafeExternalUrl } from '../../../lib/security/urls';
import { getSafeYoutubeEmbedUrl } from '../../../lib/utils/format';
import { useCodoOptional } from '../codo/codoStore';

const LazyCodoChatDrawer = lazy(() =>
  import('../codo/CodoChatDrawer').then((m) => ({ default: m.CodoChatDrawer })),
);
import { GradeRestrictedState } from '../components/GradeRestrictedState';
import { ExerciseStatusChip, LessonStatusChip } from '../components/StudentStatusChips';
import { studentApi } from '../api/studentApi';
import {
  studentKeys,
  useLessonQuery,
  usePatchLessonProgressMutation,
} from '../hooks/useStudentQueries';
import type { LessonDetail, LessonResource } from '../types';
import { isGradeRestrictedError, isSubjectVisibleForGrade } from '../utils/gradeScope';

function LessonSvgDiagram({ diagram }: { diagram: LessonResource }) {
  const { t, i18n } = useTranslation('student');
  const isAr = i18n.language.startsWith('ar');
  if (diagram.url === 'memory-box') {
    const rows = [
      { varName: 'student_name', value: '"Youssef"', typeLabel: 'str', y: 22 },
      { varName: 'score', value: '96', typeLabel: 'int', y: 74 },
      { varName: 'is_distinction', value: 'True', typeLabel: 'bool', y: 126 },
    ];
    return (
      <div dir="ltr">
        <svg
          viewBox="0 0 520 182"
          className="w-full max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-2"
          role="img"
          aria-label={diagram.title}
        >
          {rows.map((r) => (
            <g key={r.varName}>
              <rect
                x="16"
                y={r.y}
                width="148"
                height="36"
                rx="10"
                fill="var(--surface-subtle)"
                stroke="var(--border)"
                strokeWidth="1.5"
              />
              <text
                x="90"
                y={r.y + 22}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                fill="var(--brand-teal)"
              >
                {r.varName}
              </text>
              <line
                x1="168"
                y1={r.y + 18}
                x2="232"
                y2={r.y + 18}
                stroke="var(--text-muted)"
                strokeWidth="2"
                strokeDasharray="4 2"
              />
              <polygon
                points={`238,${r.y + 18} 228,${r.y + 13} 228,${r.y + 23}`}
                fill="var(--brand-teal)"
              />
              <rect
                x="244"
                y={r.y}
                width="256"
                height="36"
                rx="10"
                fill="var(--ice-halo-surface)"
                stroke="var(--brand-teal)"
                strokeWidth="1.5"
              />
              <text
                x="312"
                y={r.y + 22}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                fill="var(--ice-halo-ink)"
              >
                {r.typeLabel}
              </text>
              <text
                x="426"
                y={r.y + 22}
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fontFamily="var(--font-mono)"
                fill="var(--text)"
              >
                {r.value}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (diagram.url === 'trace-table') {
    const traceRows = [
      {
        step: t('lesson.svg.init'),
        i: '—',
        result: '1',
        note: 'accumulator = 1',
        isTextNote: false,
      },
      { step: '#1', i: '1', result: '1 * 1 = 1', note: 'range(1, 4)', isTextNote: false },
      {
        step: '#2',
        i: '2',
        result: '1 * 2 = 2',
        note: t('lesson.svg.insideLoop'),
        isTextNote: true,
      },
      {
        step: '#3',
        i: '3',
        result: '2 * 3 = 6',
        note: t('lesson.svg.stopsBefore'),
        isTextNote: true,
      },
    ];
    return (
      <div dir="ltr">
        <svg
          viewBox="0 0 540 194"
          className="w-full max-w-xl rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-2"
          role="img"
          aria-label={diagram.title}
        >
          <rect x="12" y="12" width="516" height="32" rx="8" fill="var(--butter-surface)" />
          <text
            x="54"
            y="32"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fontFamily={isAr ? undefined : 'var(--font-mono)'}
            fill="var(--butter-ink)"
          >
            {t('lesson.svg.step')}
          </text>
          <text
            x="136"
            y="32"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fontFamily="var(--font-mono)"
            fill="var(--butter-ink)"
          >
            i
          </text>
          <text
            x="272"
            y="32"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fontFamily="var(--font-mono)"
            fill="var(--butter-ink)"
          >
            result
          </text>
          <text
            x="436"
            y="32"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fontFamily={isAr ? undefined : 'var(--font-mono)'}
            fill="var(--butter-ink)"
          >
            {t('lesson.svg.traceNote')}
          </text>

          {traceRows.map((row, idx) => {
            const y = 52 + idx * 34;
            return (
              <g key={row.step}>
                <rect
                  x="12"
                  y={y}
                  width="516"
                  height="30"
                  rx="6"
                  fill={
                    idx === traceRows.length - 1
                      ? 'var(--ice-halo-surface)'
                      : 'var(--surface-subtle)'
                  }
                  stroke="var(--border-subtle)"
                  strokeWidth="1"
                />
                <text
                  x="54"
                  y={y + 19}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily={idx === 0 && isAr ? undefined : 'var(--font-mono)'}
                  fill="var(--text-muted)"
                >
                  {row.step}
                </text>
                <text
                  x="136"
                  y={y + 19}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--brand-teal)"
                >
                  {row.i}
                </text>
                <text
                  x="272"
                  y={y + 19}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="800"
                  fontFamily="var(--font-mono)"
                  fill="var(--text)"
                >
                  {row.result}
                </text>
                <text
                  x="436"
                  y={y + 19}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily={row.isTextNote && isAr ? undefined : 'var(--font-mono)'}
                  fill="var(--text-secondary)"
                >
                  {row.note}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  const safeDiagramUrl = getSafeExternalUrl(diagram.url);
  if (!safeDiagramUrl) {
    return (
      <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]">
        {diagram.title}
      </span>
    );
  }

  return (
    <a
      href={safeDiagramUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 text-xs font-bold text-[var(--brand-teal)] underline underline-offset-4"
    >
      <span>{diagram.title}</span>
      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );
}

function readLessonBookmarks(userId: string): string[] {
  try {
    const raw = window.localStorage.getItem(`codebac.lessonBookmarks.${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function readLessonNote(userId: string, lessonId: string): string {
  try {
    return window.localStorage.getItem(`codebac.lessonNotes.${userId}.${lessonId}`) ?? '';
  } catch {
    return '';
  }
}

function LessonWorkspace({ lesson }: { lesson: LessonDetail }) {
  const { t, i18n } = useTranslation('student');
  const isAr = i18n.language.startsWith('ar');
  const { user } = useAuth();
  const userId = user?.id ?? 'guest';
  const codo = useCodoOptional();
  const { pushToast } = useToast();
  const lessonId = lesson.id;

  const completeMutation = usePatchLessonProgressMutation(lessonId);

  const [readChecked, setReadChecked] = useState(
    lesson.status === 'Completed' || lesson.status === 'InProgress',
  );
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [localTutorOpen, setLocalTutorOpen] = useState(false);
  const [bookmarked, setBookmarked] = useState(() =>
    readLessonBookmarks(userId).includes(lessonId),
  );
  const [noteText, setNoteText] = useState(() => readLessonNote(userId, lessonId));

  const toggleBookmark = () => {
    const current = readLessonBookmarks(userId);
    const exists = current.includes(lessonId);
    const next = exists ? current.filter((id) => id !== lessonId) : [...current, lessonId];
    setBookmarked(!exists);
    try {
      window.localStorage.setItem(`codebac.lessonBookmarks.${userId}`, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleNoteChange = (nextVal: string) => {
    setNoteText(nextVal);
    try {
      window.localStorage.setItem(`codebac.lessonNotes.${userId}.${lessonId}`, nextVal);
    } catch {
      // ignore storage errors
    }
  };

  const summaryQuery = useQuery({
    queryKey: studentKeys.lessonSummary(lessonId),
    queryFn: () => studentApi.getLessonSummary(lessonId),
    enabled: summaryOpen && Boolean(lessonId),
  });

  const handleMarkComplete = async () => {
    try {
      const res = await completeMutation.mutateAsync({
        status: 'Completed',
        completionPercent: 100,
      });
      setReadChecked(true);
      if (res.pointsAwarded > 0) {
        pushToast({
          tone: 'success',
          title: t('lesson.completed'),
        });
      }
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const handleOpenTutor = () => {
    if (codo) {
      codo.openCodo({ lessonId });
    } else {
      setLocalTutorOpen(true);
    }
  };

  const canMarkComplete = lesson.canMarkComplete ?? !lesson.hasExercises;
  const displayTitle = isAr ? lesson.titleAr : lesson.title;
  const exercisesDone = lesson.exercises.filter(
    (e) => e.status === 'Solved' || e.status === 'Attempted',
  ).length;

  const videoResources = lesson.resources.filter((r) => r.resourceType === 'video');
  const diagramResources = lesson.resources.filter((r) => r.resourceType === 'diagram');
  const fileResources = lesson.resources.filter((r) => r.resourceType === 'file');

  return (
    <div className="space-y-6">
      {/* Breadcrumb & prev/next controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label={t('lesson.breadcrumbLabel')}
          className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]"
        >
          <Link to="/app/curriculum" className="font-semibold hover:text-[var(--text)]">
            {lesson.subjectTitle}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          <span className="font-semibold">{lesson.unitTitle}</span>
          <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          <span className="font-bold text-[var(--text)]">{displayTitle}</span>
        </nav>

        <div className="flex items-center gap-2">
          {lesson.previousLessonId && (
            <Link
              to={`/app/lessons/${lesson.previousLessonId}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:bg-[var(--ice-halo-surface)]"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              <span>{t('lesson.prevLesson')}</span>
            </Link>
          )}
          {lesson.nextLessonId && (
            <Link
              to={`/app/lessons/${lesson.nextLessonId}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-3 py-1.5 text-xs font-bold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
            >
              <span>{t('lesson.nextLesson')}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Header Card */}
      <Card
        padding="md"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <LessonStatusChip status={lesson.status} />
            <Chip variant="neutral" size="sm">
              <Clock className="h-3 w-3" aria-hidden="true" />
              <span>{t('common.minutes', { count: lesson.estimatedMinutes })}</span>
            </Chip>
            <Chip variant="ice" size="sm">
              <BookOpen className="h-3 w-3" aria-hidden="true" />
              <span>{t('lesson.textbookRef', { ref: lesson.textbookReference })}</span>
            </Chip>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">{displayTitle}</h1>
        </div>

        <button
          type="button"
          aria-pressed={bookmarked}
          onClick={toggleBookmark}
          className={cn(
            'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors',
            bookmarked
              ? 'border-[var(--butter-border)] bg-[var(--butter-surface)] text-[var(--butter-ink)]'
              : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
          )}
        >
          <Bookmark className={cn('h-4 w-4', bookmarked && 'fill-current')} aria-hidden="true" />
          <span>{bookmarked ? t('lesson.bookmarkSaved') : t('lesson.bookmarkAdd')}</span>
        </button>
      </Card>

      {/* Main Content + Side Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <Card padding="lg" className="space-y-6">
            <MarkdownContent
              content={lesson.contentMarkdown}
              glossaryTerms={lesson.glossaryTerms}
            />

            {/* Diagrams */}
            {diagramResources.length > 0 && (
              <div className="space-y-3 border-t border-[var(--border-subtle)] pt-5">
                <h2 className="text-base font-extrabold text-[var(--text)]">
                  {t('lesson.diagramsTitle')}
                </h2>
                {diagramResources.map((diag) => (
                  <div
                    key={diag.id}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-3"
                  >
                    <div className="text-sm font-bold text-[var(--text)]">{diag.title}</div>
                    {diag.caption && (
                      <p className="text-xs text-[var(--text-secondary)]">{diag.caption}</p>
                    )}
                    <LessonSvgDiagram diagram={diag} />
                  </div>
                ))}
              </div>
            )}

            {/* Video Embed */}
            {videoResources.length > 0 && (
              <div className="space-y-3 border-t border-[var(--border-subtle)] pt-5">
                <h2 className="text-base font-extrabold text-[var(--text)]">
                  {t('lesson.videoTitle')}
                </h2>
                {videoResources.map((vid) => {
                  const safeSrc = getSafeYoutubeEmbedUrl(vid.url);
                  return (
                    <div key={vid.id} className="space-y-2">
                      {safeSrc ? (
                        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bezel)] aspect-video">
                          <iframe
                            src={safeSrc}
                            title={vid.title}
                            className="h-full w-full"
                            loading="lazy"
                            referrerPolicy="strict-origin-when-cross-origin"
                            sandbox="allow-scripts allow-same-origin allow-presentation"
                            allow="encrypted-media; picture-in-picture; fullscreen"
                            allowFullScreen
                          />
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 text-xs font-semibold text-[var(--text-muted)]">
                          {t('lesson.videoUnavailable')}
                        </div>
                      )}
                      {vid.caption && (
                        <p className="text-xs text-[var(--text-muted)]">{vid.caption}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Downloadable File Resources */}
            {fileResources.length > 0 && (
              <div className="space-y-3 border-t border-[var(--border-subtle)] pt-5">
                <h2 className="text-base font-extrabold text-[var(--text)]">
                  {t('lesson.filesTitle')}
                </h2>
                <div className="space-y-2">
                  {fileResources.map((file) => {
                    const safeFileUrl = getSafeExternalUrl(file.url);
                    if (!safeFileUrl) {
                      return (
                        <div
                          key={file.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3 text-xs font-semibold text-[var(--text-muted)]"
                        >
                          <span className="flex items-center gap-2">
                            <FileDown className="h-4 w-4" aria-hidden="true" />
                            <span>{file.title}</span>
                          </span>
                        </div>
                      );
                    }
                    return (
                      <a
                        key={file.id}
                        href={safeFileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3 text-xs font-bold text-[var(--text)] hover:border-[var(--brand-teal)]"
                      >
                        <span className="flex items-center gap-2">
                          <FileDown
                            className="h-4 w-4 text-[var(--brand-teal)]"
                            aria-hidden="true"
                          />
                          <span>{file.title}</span>
                        </span>
                        <ExternalLink
                          className="h-3.5 w-3.5 text-[var(--text-muted)]"
                          aria-hidden="true"
                        />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </Card>

          {/* Exercises List */}
          {lesson.exercises.length > 0 && (
            <Card padding="md" className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-[var(--text)]">
                  {t('lesson.exercisesTitle')}
                </h2>
                <Chip variant="ice" size="sm">
                  {exercisesDone}/{lesson.exercises.length}
                </Chip>
              </div>

              <div className="space-y-2.5">
                {lesson.exercises.map((ex) => (
                  <div
                    key={ex.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Code2 className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
                        <span className="text-sm font-extrabold text-[var(--text)]">
                          {ex.title}
                        </span>
                        <ExerciseStatusChip status={ex.status} />
                      </div>
                      <p className="text-xs text-[var(--text-muted)]">
                        {t('lesson.submissionsUsed', {
                          used: ex.submissionsUsed,
                          max: ex.maxSubmissions,
                        })}
                      </p>
                    </div>

                    <Link
                      to={`/app/exercises/${ex.id}`}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-bold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
                    >
                      <span>{t('lesson.openExercise')}</span>
                      <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Side Column */}
        <aside className="lg:col-span-4 space-y-4">
          <Card padding="md" className="space-y-4">
            <h2 className="text-base font-extrabold text-[var(--text)]">
              {t('lesson.checklistTitle')}
            </h2>

            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={readChecked}
                  onClick={() => setReadChecked((prev) => !prev)}
                  className="flex items-center gap-2.5 font-semibold text-[var(--text)] cursor-pointer hover:text-[var(--brand-teal)]"
                >
                  {readChecked ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[var(--success-ink)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                      aria-hidden="true"
                    />
                  )}
                  <span>{t('lesson.checkRead')}</span>
                </button>
              </li>

              {lesson.exercises.length > 0 && (
                <li className="flex items-center gap-2.5 font-semibold text-[var(--text)]">
                  {exercisesDone === lesson.exercises.length ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[var(--success-ink)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    {t('lesson.checkExercises', {
                      done: exercisesDone,
                      total: lesson.exercises.length,
                    })}
                  </span>
                </li>
              )}

              {lesson.quiz && (
                <li className="flex items-center gap-2.5 font-semibold text-[var(--text)]">
                  {lesson.quiz.attemptsUsed > 0 ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[var(--success-ink)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                      aria-hidden="true"
                    />
                  )}
                  <span>{t('lesson.checkQuiz')}</span>
                </li>
              )}
            </ul>

            {/* Mark Complete button / explanation */}
            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              {lesson.status === 'Completed' ? (
                <div className="rounded-2xl border border-[var(--success-border)] bg-[var(--success-surface)] px-3.5 py-2.5 text-xs font-bold text-[var(--success-ink)]">
                  {t('lesson.completed')}
                </div>
              ) : (
                <>
                  <Button
                    fullWidth
                    shimmer={canMarkComplete}
                    disabled={!canMarkComplete}
                    loading={completeMutation.isPending}
                    onClick={handleMarkComplete}
                  >
                    {t('lesson.markComplete')}
                  </Button>
                  {!canMarkComplete && (
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      {t('lesson.autoCompleteNote')}
                    </p>
                  )}
                </>
              )}
            </div>

            <div className="flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-3">
              <Button variant="secondary" fullWidth onClick={() => setSummaryOpen(true)}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{t('lesson.summarizeBtn')}</span>
              </Button>
              <Button variant="pastel" fullWidth onClick={handleOpenTutor}>
                <Codo size="2xs" mood="wave" className="-my-1" />
                <span>{t('lesson.askTutorBtn')}</span>
              </Button>
            </div>
          </Card>

          {/* Quiz Card */}
          {lesson.quiz && (
            <Card
              padding="md"
              variant={lesson.quiz.locked ? 'default' : 'lavender'}
              className="space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {lesson.quiz.locked ? (
                    <Lock className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                  ) : (
                    <FileQuestion
                      className="h-4 w-4 text-[var(--lavender-ink)]"
                      aria-hidden="true"
                    />
                  )}
                  <h2 className="text-sm font-extrabold text-[var(--text)]">
                    {t('lesson.quizCardTitle')}
                  </h2>
                </div>
                <Chip variant="neutral" size="sm">
                  {lesson.quiz.attemptsUsed}/{lesson.quiz.maxAttempts}
                </Chip>
              </div>
              <p className="text-sm font-bold text-[var(--text)]">{lesson.quiz.title}</p>
              {lesson.quiz.locked ? (
                <p className="text-xs text-[var(--text-muted)]">{t('lesson.quizLockedNote')}</p>
              ) : (
                <Link
                  to={`/app/quizzes/${lesson.quiz.id}`}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2.5 text-xs font-bold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
                >
                  <span>{t('lesson.startQuiz')}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                </Link>
              )}
            </Card>
          )}

          {/* Lesson Glossary Strip */}
          {lesson.glossaryTerms.length > 0 && (
            <Card padding="md" className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-[var(--text)]">
                  {t('lesson.glossaryTitle')}
                </h2>
                <Link
                  to="/app/glossary"
                  className="text-[11px] font-bold text-[var(--brand-teal)] hover:underline"
                >
                  {t('lesson.openFullGlossary')}
                </Link>
              </div>
              <div className="space-y-2">
                {lesson.glossaryTerms.map((term) => (
                  <div
                    key={term.id}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-2.5 space-y-1"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-1.5 text-xs font-extrabold">
                      <span dir="ltr" className="text-[var(--text)]">
                        {term.termEn}
                      </span>
                      <span dir="rtl" className="text-[var(--brand-teal)]">
                        {term.termAr}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                      {isAr ? term.definitionAr : term.definitionEn}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Personal Study Notes */}
          <Card padding="md" className="space-y-2.5">
            <h2 className="text-sm font-extrabold text-[var(--text)]">{t('lesson.notesTitle')}</h2>
            <Textarea
              aria-label={t('lesson.notesTitle')}
              placeholder={t('lesson.notesPlaceholder')}
              value={noteText}
              onChange={(e) => handleNoteChange(e.target.value)}
              rows={3}
            />
            <p className="text-[11px] text-[var(--text-muted)]">{t('lesson.notesSavedHint')}</p>
          </Card>
        </aside>
      </div>

      {/* Summary Drawer */}
      <Drawer
        open={summaryOpen}
        onClose={() => setSummaryOpen(false)}
        title={t('lesson.summaryDrawerTitle')}
        subtitle={displayTitle}
      >
        {summaryQuery.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-6 w-48" />
            <Skeleton variant="card" />
          </div>
        ) : summaryQuery.isError ? (
          <ErrorState onRetry={() => void summaryQuery.refetch()} />
        ) : summaryQuery.data ? (
          <div className="space-y-5">
            <MarkdownContent content={summaryQuery.data.summaryMarkdown} />
            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
              <h3 className="text-sm font-extrabold text-[var(--text)]">
                {t('lesson.keyTakeaways')}
              </h3>
              <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                {summaryQuery.data.keyTakeaways.map((item, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3 py-2"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </Drawer>

      {/* Local Codo Drawer fallback when LessonPage is rendered outside StudentShell */}
      {!codo && localTutorOpen && (
        <Suspense fallback={null}>
          <LazyCodoChatDrawer
            open={localTutorOpen}
            onClose={() => setLocalTutorOpen(false)}
            lessonId={lessonId}
          />
        </Suspense>
      )}
    </div>
  );
}

export function LessonPage() {
  const { lessonId = '' } = useParams();
  const { user } = useAuth();
  const lessonQuery = useLessonQuery(lessonId);

  if (lessonQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-80" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <Skeleton variant="card" />
          </div>
          <div className="lg:col-span-4">
            <Skeleton variant="card" />
          </div>
        </div>
      </div>
    );
  }

  if (lessonQuery.isError && isGradeRestrictedError(lessonQuery.error)) {
    return <GradeRestrictedState />;
  }

  if (lessonQuery.isError || !lessonQuery.data) {
    return <ErrorState onRetry={() => void lessonQuery.refetch()} />;
  }

  if (
    !isSubjectVisibleForGrade(
      { id: lessonQuery.data.subjectId, title: lessonQuery.data.subjectTitle },
      user?.grade,
    )
  ) {
    return <GradeRestrictedState />;
  }

  return <LessonWorkspace key={lessonQuery.data.id} lesson={lessonQuery.data} />;
}
