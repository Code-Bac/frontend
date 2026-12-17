import { useId, useMemo, useState } from 'react';
import { Code2, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../app/providers/AuthProvider';
import { Button, ClayAvatar } from '../../../components/ui';
import { MarkdownContent } from '../../../components/ui/MarkdownContent';
import { cn } from '../../../lib/utils/cn';
import { CodeBlockDrawer, EditorModeToggle } from './CommunityCodeTools';
import { appendFencedCodeBlock, type CodeLanguageId } from './communityUtils';

export interface SocialReplyComposerProps {
  isSubmitting: boolean;
  onSubmit: (content: string, onSuccessReset: () => void) => void;
}

export function SocialReplyComposer({ isSubmitting, onSubmit }: SocialReplyComposerProps) {
  const { t } = useTranslation('student');
  const { user } = useAuth();
  const replyInputId = useId();
  const codeInputId = useId();

  const [viewMode, setViewMode] = useState<'write' | 'preview'>('write');
  const [text, setText] = useState('');
  const [codeDrawerOpen, setCodeDrawerOpen] = useState(false);
  const [codeLang, setCodeLang] = useState<CodeLanguageId>('python');
  const [codeDraft, setCodeDraft] = useState('');

  const combinedReply = useMemo(
    () => appendFencedCodeBlock(text, codeLang, codeDraft),
    [text, codeLang, codeDraft],
  );

  const canSubmit = combinedReply.trim().length >= 3;

  const resetComposer = () => {
    setText('');
    setCodeDraft('');
    setCodeDrawerOpen(false);
    setViewMode('write');
  };

  const handleInsertCode = () => {
    if (!codeDraft.trim()) return;
    setText((prev) => appendFencedCodeBlock(prev, codeLang, codeDraft));
    setCodeDraft('');
    setCodeDrawerOpen(false);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!canSubmit || isSubmitting) return;
    onSubmit(combinedReply.trim(), resetComposer);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[26px] border border-[var(--border-subtle)] bg-[var(--surface)] p-4 shadow-bento sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[var(--lavender-surface)]">
            <ClayAvatar avatarKey={user?.avatarKey || 'youssef'} className="h-9 w-9" />
          </div>
          <label htmlFor={replyInputId} className="text-sm font-extrabold text-[var(--text)]">
            {t('community.answerBoxLabel')}
          </label>
        </div>

        <EditorModeToggle viewMode={viewMode} onChange={setViewMode} />
      </div>

      {viewMode === 'write' ? (
        <div className="space-y-3">
          <textarea
            id={replyInputId}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder={t('community.answerPlaceholder')}
            rows={3}
            className="w-full resize-y rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-teal)] focus:bg-[var(--surface)] focus:outline-none"
          />

          {codeDrawerOpen && (
            <CodeBlockDrawer
              inputId={codeInputId}
              codeLang={codeLang}
              codeDraft={codeDraft}
              onChangeLang={setCodeLang}
              onChangeDraft={setCodeDraft}
              onInsert={handleInsertCode}
              onClose={() => setCodeDrawerOpen(false)}
            />
          )}
        </div>
      ) : (
        <div className="min-h-[96px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
          {combinedReply.trim() ? (
            <MarkdownContent content={combinedReply} />
          ) : (
            <p className="text-xs text-[var(--text-muted)]">
              {t('community.composer.previewEmptyBody')}
            </p>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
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

        <Button type="submit" disabled={!canSubmit} loading={isSubmitting}>
          <Send className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          <span>{t('community.submitAnswer')}</span>
        </Button>
      </div>
    </form>
  );
}
