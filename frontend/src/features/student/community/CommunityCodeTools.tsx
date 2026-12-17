import type { RefObject } from 'react';
import { Code2, Eye, PenLine, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../lib/utils/cn';
import { CODE_LANGUAGES, type CodeLanguageId } from './communityUtils';

export function EditorModeToggle({
  viewMode,
  onChange,
}: {
  viewMode: 'write' | 'preview';
  onChange: (next: 'write' | 'preview') => void;
}) {
  const { t } = useTranslation('student');

  return (
    <div
      role="group"
      aria-label={t('community.composer.editorModeLabel')}
      className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-0.5 text-[11px] font-bold"
    >
      <button
        type="button"
        aria-pressed={viewMode === 'write'}
        onClick={() => onChange('write')}
        className={cn(
          'inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 transition-colors',
          viewMode === 'write'
            ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
        )}
      >
        <PenLine className="h-3 w-3" aria-hidden="true" />
        <span>{t('community.composer.writeTab')}</span>
      </button>
      <button
        type="button"
        aria-pressed={viewMode === 'preview'}
        onClick={() => onChange('preview')}
        className={cn(
          'inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 transition-colors',
          viewMode === 'preview'
            ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
        )}
      >
        <Eye className="h-3 w-3" aria-hidden="true" />
        <span>{t('community.composer.previewTab')}</span>
      </button>
    </div>
  );
}

export function CodeBlockDrawer({
  inputId,
  textareaRef,
  codeLang,
  codeDraft,
  showHint = false,
  onChangeLang,
  onChangeDraft,
  onInsert,
  onClose,
}: {
  inputId: string;
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  codeLang: CodeLanguageId;
  codeDraft: string;
  showHint?: boolean;
  onChangeLang: (lang: CodeLanguageId) => void;
  onChangeDraft: (next: string) => void;
  onInsert: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation('student');

  return (
    <div className="rounded-2xl border border-[var(--bezel-border)] bg-[var(--bezel)] p-3.5 text-[var(--text-on-bezel)]">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
          {CODE_LANGUAGES.map((langOption) => (
            <button
              key={langOption.id}
              type="button"
              aria-pressed={codeLang === langOption.id}
              onClick={() => onChangeLang(langOption.id)}
              className={cn(
                'cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] font-bold transition-colors',
                codeLang === langOption.id
                  ? 'bg-[var(--ice-halo)] text-[var(--vantablack)]'
                  : 'bg-white/10 text-[var(--text-muted-on-bezel)] hover:bg-white/20 hover:text-white',
              )}
            >
              {langOption.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={t('community.composer.closeCodeBox')}
          className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/10 text-[var(--text-muted-on-bezel)] hover:bg-white/20 hover:text-white"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <label htmlFor={inputId} className="sr-only">
        {t('community.composer.codePlaceholder')}
      </label>
      <textarea
        ref={textareaRef}
        id={inputId}
        dir="ltr"
        spellCheck={false}
        value={codeDraft}
        onChange={(e) => onChangeDraft(e.target.value)}
        placeholder={t('community.composer.codePlaceholder')}
        rows={4}
        className="code-scroll w-full resize-y rounded-xl border border-[var(--bezel-border)] bg-[var(--bezel-editor-bg)] p-3 font-mono text-xs leading-relaxed text-[var(--ice-halo)] placeholder:text-[var(--text-muted-on-bezel)]/70 focus:border-[var(--ice-halo)] focus:outline-none"
      />

      <div
        className={cn(
          'mt-2.5 flex items-center gap-2',
          showHint ? 'justify-between' : 'justify-end',
        )}
      >
        {showHint && (
          <span className="text-[11px] text-[var(--text-muted-on-bezel)]">
            {t('community.composer.codeAutoAttachHint')}
          </span>
        )}
        <button
          type="button"
          disabled={!codeDraft.trim()}
          onClick={onInsert}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--butter-pill)] px-3 py-1 text-xs font-extrabold text-[var(--vantablack)] transition-transform hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('community.composer.insertCodeBtn')}</span>
        </button>
      </div>
    </div>
  );
}
