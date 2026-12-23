import { useEffect, useRef, type FormEvent } from 'react';
import { AlertTriangle, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Codo } from '../../../components/codo';
import {
  Button,
  Chip,
  Drawer,
  ErrorState,
  Input,
  Skeleton,
} from '../../../components/ui';
import { MarkdownContent } from '../../../components/ui/MarkdownContent';
import { cn } from '../../../lib/utils/cn';
import { useCodoChat, type CodoPromptRequest } from './useCodoChat';

export type { CodoPromptRequest };

export interface CodoChatDrawerProps {
  open: boolean;
  onClose: () => void;
  lessonId?: string;
  promptRequest?: CodoPromptRequest;
}

export function CodoChatDrawer({
  open,
  onClose,
  lessonId,
  promptRequest,
}: CodoChatDrawerProps) {
  const { t } = useTranslation('student');
  const chat = useCodoChat({ open, lessonId, promptRequest });
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' });
  }, [open, chat.messages.length, chat.isPending]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    chat.sendMessage(chat.input);
  };

  const placeholder = lessonId ? t('lesson.tutorPlaceholder') : t('codo.generalPlaceholder');
  const subtitle = lessonId ? t('lesson.tutorSubtitle') : t('codo.drawerSubtitle');

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={t('codo.drawerTitle')}
      subtitle={subtitle}
      headerVisual={<Codo size="sm" mood={chat.mood} />}
      mobileFullScreen
      size="lg"
      footer={
        <form onSubmit={onSubmit} className="flex w-full items-center gap-2">
          <Input
            value={chat.input}
            onChange={(e) => chat.setInput(e.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            className="flex-1"
          />
          <Button
            type="submit"
            disabled={!chat.input.trim() || chat.isPending}
            loading={chat.isPending}
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t('lesson.tutorSend')}</span>
          </Button>
        </form>
      }
    >
      <div className="space-y-4">
        {/* Socratic Mode Toggle + Pastel Suggestion Chips */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={chat.socraticMode}
            onClick={() => chat.setSocraticMode((prev) => !prev)}
            className={cn(
              'cursor-pointer rounded-full border px-3 py-1.5 text-xs font-extrabold transition-colors',
              chat.socraticMode
                ? 'border-[var(--brand-teal)] bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]'
                : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
            )}
          >
            {chat.socraticMode ? t('lesson.socraticModeOn') : t('lesson.socraticModeOff')}
          </button>
          <button
            type="button"
            disabled={chat.isPending}
            onClick={() => chat.sendMessage(t('lesson.tutorChips.explainSimply'))}
            className="cursor-pointer rounded-full border border-[var(--border-teal-subtle)] bg-[var(--ice-halo-surface)] px-3 py-1.5 text-xs font-bold text-[var(--ice-halo-ink)] transition-colors hover:border-[var(--brand-teal)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t('lesson.tutorChips.explainSimply')}
          </button>
          <button
            type="button"
            disabled={chat.isPending}
            onClick={() => chat.sendMessage(t('lesson.tutorChips.giveExample'))}
            className="cursor-pointer rounded-full border border-[var(--butter-border)] bg-[var(--butter-surface)] px-3 py-1.5 text-xs font-bold text-[var(--butter-ink)] transition-colors hover:border-[var(--brand-teal)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t('lesson.tutorChips.giveExample')}
          </button>
          <button
            type="button"
            disabled={chat.isPending}
            onClick={() => chat.sendMessage(t('lesson.tutorChips.socratic'), 'socratic')}
            className="cursor-pointer rounded-full border border-[var(--lavender-border)] bg-[var(--lavender-surface)] px-3 py-1.5 text-xs font-bold text-[var(--lavender-ink)] transition-colors hover:border-[var(--brand-teal)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t('lesson.tutorChips.socratic')}
          </button>
        </div>

        {chat.isLoadingHistory ? (
          <Skeleton variant="card" />
        ) : chat.isHistoryError ? (
          <ErrorState onRetry={() => void chat.refetchHistory()} />
        ) : (
          <div className="space-y-3">
            {chat.messages.length === 0 && !chat.isPending && !chat.error && (
              <div className="flex flex-col items-center justify-center gap-3 py-6 text-center">
                <Codo size="lg" mood="wave" showGlyphs />
                <div className="space-y-1">
                  <p className="text-base font-extrabold text-[var(--text)]">
                    {t('codo.emptyTitle')}
                  </p>
                  <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
                    {t('codo.emptyHistory')}
                  </p>
                </div>
              </div>
            )}

            {chat.messages.map((msg) =>
              msg.role === 'student' ? (
                <div
                  key={msg.id}
                  className="ms-8 rounded-2xl rounded-ee-md bg-[var(--surface-teal)] p-3.5 text-sm text-[var(--text-on-bezel)] shadow-bento"
                >
                  <p className="font-semibold leading-relaxed">{msg.content}</p>
                </div>
              ) : (
                <div key={msg.id} className="me-3 flex items-start gap-2.5">
                  <Codo size="xs" mood="idle" className="mt-1" />
                  <div className="min-w-0 flex-1 space-y-2 rounded-2xl rounded-es-md border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 text-sm text-[var(--text)]">
                    {msg.outOfScope && (
                      <Chip variant="warning" size="sm">
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        <span>{t('lesson.tutorOutOfScope')}</span>
                      </Chip>
                    )}

                    <MarkdownContent content={msg.content} />

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-2 text-[11px]">
                        <span className="font-bold text-[var(--text-muted)]">
                          {t('lesson.tutorSources')}
                        </span>
                        {msg.sources.map((src, idx) => (
                          <Link
                            key={`${src.sourceId}-${idx}`}
                            to={
                              src.sourceType === 'Exercise'
                                ? `/app/exercises/${src.sourceId}`
                                : src.sourceType === 'Lesson'
                                  ? `/app/lessons/${src.sourceId}`
                                  : `/app/curriculum`
                            }
                            onClick={onClose}
                            className="rounded-full border border-[var(--border-teal-subtle)] bg-[var(--surface)] px-2.5 py-0.5 font-bold text-[var(--brand-teal)] underline underline-offset-2 transition-colors hover:bg-[var(--ice-halo-surface)]"
                          >
                            {src.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}

            {chat.isPending && (
              <div
                aria-live="polite"
                className="me-4 flex items-center gap-2.5 rounded-2xl border border-[var(--border-teal-subtle)] bg-[var(--ice-halo-surface)]/70 p-3 text-xs font-bold text-[var(--ice-halo-ink)]"
              >
                <Codo size="xs" mood="think" />
                <span>{t('codo.typing')}</span>
              </div>
            )}

            {chat.error && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-surface)] p-3 text-xs font-bold text-[var(--danger-ink)]"
              >
                <span>{chat.error}</span>
                {chat.canRetry && (
                  <Button size="sm" variant="outline" onClick={chat.retryLast}>
                    {t('common.retry')}
                  </Button>
                )}
              </div>
            )}

            <div ref={endRef} />
          </div>
        )}
      </div>
    </Drawer>
  );
}
