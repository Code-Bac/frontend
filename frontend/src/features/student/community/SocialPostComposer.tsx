import { useId, useMemo, useRef, useState } from 'react';
import { BookOpen, Code2, PenLine, Send, X } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import { Button, ClayAvatar } from '../../../components/ui';
import { MarkdownContent } from '../../../components/ui/MarkdownContent';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { pickLocalized } from '../../../lib/utils/format';
import { studentApi } from '../api/studentApi';
import { studentKeys, useAllCurriculumUnitsQuery } from '../hooks/useStudentQueries';
import { CodeBlockDrawer, EditorModeToggle } from './CommunityCodeTools';
import { appendFencedCodeBlock, type CodeLanguageId } from './communityUtils';

export interface SocialPostComposerProps {
  defaultExpanded?: boolean;
  collapsible?: boolean;
  onCreated: (postId: string) => void;
}

export function SocialPostComposer({
  defaultExpanded = false,
  collapsible = true,
  onCreated,
}: SocialPostComposerProps) {
  const { t, i18n } = useTranslation('student');
  const { user } = useAuth();
  const { pushToast } = useToast();
  const qc = useQueryClient();
  const { units } = useAllCurriculumUnitsQuery();

  const titleInputId = useId();
  const contentInputId = useId();
  const lessonSelectId = useId();
  const codeInputId = useId();

  const titleInputRef = useRef<HTMLInputElement>(null);
  const lessonSelectRef = useRef<HTMLSelectElement>(null);
  const codeTextareaRef = useRef<HTMLTextAreaElement>(null);

  const [expanded, setExpanded] = useState(defaultExpanded);
  const [viewMode, setViewMode] = useState<'write' | 'preview'>('write');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [codeDrawerOpen, setCodeDrawerOpen] = useState(false);
  const [codeLang, setCodeLang] = useState<CodeLanguageId>('python');
  const [codeDraft, setCodeDraft] = useState('');
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});

  const lessonOptions = useMemo(() => {
    const items = units.flatMap((u) =>
      u.lessons.map((l) => ({
        value: l.id,
        label: pickLocalized(l.title, l.titleAr, i18n.language),
      })),
    );
    return [{ value: '', label: t('community.noLessonTag') }, ...items];
  }, [i18n.language, t, units]);

  const combinedContent = useMemo(
    () => appendFencedCodeBlock(content, codeLang, codeDraft),
    [content, codeLang, codeDraft],
  );

  const createMutation = useMutation({
    mutationFn: (payload: { title: string; content: string; lessonId: string | null }) =>
      studentApi.createCommunityPost(payload),
    onSuccess: (created) => {
      setTitle('');
      setContent('');
      setLessonId('');
      setCodeDraft('');
      setCodeDrawerOpen(false);
      setViewMode('write');
      setErrors({});
      if (collapsible) {
        setExpanded(false);
      }
      void qc.invalidateQueries({ queryKey: studentKeys.communityPostsAll() });
      pushToast({
        tone: 'success',
        title: t('community.composer.publishedToast'),
      });
      onCreated(created.id);
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const openComposer = (focusTarget: 'title' | 'code' | 'lesson') => {
    setExpanded(true);
    setViewMode('write');
    if (focusTarget === 'code') {
      setCodeDrawerOpen(true);
    }
    window.setTimeout(() => {
      if (focusTarget === 'code') {
        codeTextareaRef.current?.focus();
      } else if (focusTarget === 'lesson') {
        lessonSelectRef.current?.focus();
      } else {
        titleInputRef.current?.focus();
      }
    }, 30);
  };

  const handleInsertCode = () => {
    if (!codeDraft.trim()) return;
    setContent((prev) => appendFencedCodeBlock(prev, codeLang, codeDraft));
    setCodeDraft('');
    setCodeDrawerOpen(false);
    setErrors((prev) => ({ ...prev, content: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const finalContent = combinedContent.trim();

    const nextErrors: { title?: string; content?: string } = {};
    if (trimmedTitle.length < 4) {
      nextErrors.title = t('community.validation.titleRequired');
    }
    if (finalContent.length < 8) {
      nextErrors.content = t('community.validation.contentRequired');
    }

    if (nextErrors.title || nextErrors.content) {
      setErrors(nextErrors);
      setViewMode('write');
      return;
    }

    setErrors({});
    createMutation.mutate({
      title: trimmedTitle,
      content: finalContent,
      lessonId: lessonId || null,
    });
  };

  if (!expanded) {
    return (
      <div className="rounded-[26px] border border-[var(--border-subtle)] bg-[var(--surface)] p-4 shadow-bento sm:p-5">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-[var(--lavender-surface)] ring-2 ring-[var(--border-subtle)]">
            <ClayAvatar avatarKey={user?.avatarKey || 'youssef'} className="h-11 w-11" />
          </div>
          <button
            type="button"
            onClick={() => openComposer('title')}
            className="flex min-h-11 flex-1 cursor-pointer items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-2.5 text-start text-xs font-semibold text-[var(--text-muted)] transition-all hover:border-[var(--brand-teal)] hover:bg-[var(--surface)] hover:text-[var(--text)] sm:text-sm"
          >
            {t('community.composer.collapsedPrompt')}
          </button>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
          <button
            type="button"
            onClick={() => openComposer('code')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--ice-halo-surface)] px-3.5 py-1.5 text-xs font-bold text-[var(--ice-halo-ink)] transition-transform hover:-translate-y-0.5 active:scale-95"
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('community.composer.quickAddCode')}</span>
          </button>

          <button
            type="button"
            onClick={() => openComposer('lesson')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--lavender-surface)] px-3.5 py-1.5 text-xs font-bold text-[var(--lavender-ink)] transition-transform hover:-translate-y-0.5 active:scale-95"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('community.composer.quickTagLesson')}</span>
          </button>

          <button
            type="button"
            onClick={() => openComposer('title')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--butter-surface)] px-3.5 py-1.5 text-xs font-bold text-[var(--butter-ink)] transition-transform hover:-translate-y-0.5 active:scale-95"
          >
            <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('community.composer.quickAsk')}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[26px] border-2 border-[var(--brand-teal)]/35 bg-[var(--surface)] p-4 shadow-lifted sm:p-5 animate-pop"
    >
      {/* Composer Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[var(--lavender-surface)] ring-2 ring-[var(--border-subtle)]">
            <ClayAvatar avatarKey={user?.avatarKey || 'youssef'} className="h-10 w-10" />
          </div>
          <div>
            <p className="text-sm font-extrabold text-[var(--text)]">{user?.fullName}</p>
            <p className="text-[11px] font-medium text-[var(--text-muted)]">
              {t('community.composer.askingCommunity')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <EditorModeToggle viewMode={viewMode} onChange={setViewMode} />

          {collapsible && (
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label={t('common.cancel')}
              title={t('common.cancel')}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--border-subtle)] hover:text-[var(--text)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {viewMode === 'write' ? (
        <div className="space-y-3">
          {/* Title Input */}
          <div>
            <label htmlFor={titleInputId} className="sr-only">
              {t('community.postTitleLabel')}
            </label>
            <input
              ref={titleInputRef}
              id={titleInputId}
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder={t('community.postTitlePlaceholder')}
              maxLength={140}
              className="w-full border-b border-[var(--border-subtle)] bg-transparent pb-2.5 text-base font-extrabold text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-teal)] focus:outline-none sm:text-lg"
            />
            {errors.title && (
              <p role="alert" className="mt-1 text-xs font-semibold text-[var(--danger-ink)]">
                {errors.title}
              </p>
            )}
          </div>

          {/* Body Textarea */}
          <div>
            <label htmlFor={contentInputId} className="sr-only">
              {t('community.postDetailsLabel')}
            </label>
            <textarea
              id={contentInputId}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (errors.content) setErrors((prev) => ({ ...prev, content: undefined }));
              }}
              placeholder={t('community.postDetailsPlaceholder')}
              rows={4}
              className="w-full resize-y rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-teal)] focus:bg-[var(--surface)] focus:outline-none"
            />
            {errors.content && (
              <p role="alert" className="mt-1 text-xs font-semibold text-[var(--danger-ink)]">
                {errors.content}
              </p>
            )}
          </div>

          {/* 1-Click Dark-Bezel Code Block Builder */}
          {codeDrawerOpen && (
            <CodeBlockDrawer
              inputId={codeInputId}
              textareaRef={codeTextareaRef}
              codeLang={codeLang}
              codeDraft={codeDraft}
              showHint
              onChangeLang={setCodeLang}
              onChangeDraft={(next) => {
                setCodeDraft(next);
                if (errors.content && next.trim().length > 0) {
                  setErrors((prev) => ({ ...prev, content: undefined }));
                }
              }}
              onInsert={handleInsertCode}
              onClose={() => setCodeDrawerOpen(false)}
            />
          )}
        </div>
      ) : (
        <div className="min-h-[150px] space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
          <h3 className="text-base font-extrabold text-[var(--text)]">
            {title.trim() || t('community.composer.previewEmptyTitle')}
          </h3>
          {combinedContent.trim() ? (
            <MarkdownContent content={combinedContent} />
          ) : (
            <p className="text-xs text-[var(--text-muted)]">
              {t('community.composer.previewEmptyBody')}
            </p>
          )}
        </div>
      )}

      {/* Bottom Toolbar */}
      <div className="mt-4 flex flex-col justify-between gap-3 border-t border-[var(--border-subtle)] pt-3.5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative inline-flex items-center">
            <BookOpen
              className="pointer-events-none absolute start-3 h-3.5 w-3.5 text-[var(--brand-teal)]"
              aria-hidden="true"
            />
            <label htmlFor={lessonSelectId} className="sr-only">
              {t('community.postLessonLabel')}
            </label>
            <select
              ref={lessonSelectRef}
              id={lessonSelectId}
              value={lessonId}
              onChange={(e) => setLessonId(e.target.value)}
              className="max-w-[220px] cursor-pointer truncate rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] py-1.5 pe-3 ps-8 text-xs font-bold text-[var(--text)] focus:border-[var(--brand-teal)] focus:outline-none"
            >
              {lessonOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            aria-pressed={codeDrawerOpen}
            onClick={() => {
              setViewMode('write');
              setCodeDrawerOpen((prev) => !prev);
            }}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors',
              codeDrawerOpen
                ? 'border-[var(--brand-teal)] bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]'
                : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
            )}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('community.composer.addCodeBtn')}</span>
          </button>
        </div>

        <Button type="submit" shimmer loading={createMutation.isPending}>
          <Send className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          <span>{t('community.publishPost')}</span>
        </Button>
      </div>
    </form>
  );
}
