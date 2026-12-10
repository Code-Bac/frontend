import { lazy, Suspense, useRef, useState } from 'react';
import { Bold, Code, Eye, FileCode2, Heading2, Italic, List } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Skeleton, Textarea } from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';

const LazyMarkdownContent = lazy(() =>
  import('../../../components/ui/MarkdownContent').then((m) => ({ default: m.MarkdownContent })),
);

type ToolbarAction = 'h2' | 'bold' | 'italic' | 'inlineCode' | 'codeBlock' | 'list';

const TOOLBAR_SPECS: readonly {
  action: ToolbarAction;
  labelKey: string;
  icon: typeof Heading2;
}[] = [
  { action: 'h2', labelKey: 'editor.toolbar.h2', icon: Heading2 },
  { action: 'bold', labelKey: 'editor.toolbar.bold', icon: Bold },
  { action: 'italic', labelKey: 'editor.toolbar.italic', icon: Italic },
  { action: 'inlineCode', labelKey: 'editor.toolbar.inlineCode', icon: Code },
  { action: 'codeBlock', labelKey: 'editor.toolbar.codeBlock', icon: FileCode2 },
  { action: 'list', labelKey: 'editor.toolbar.list', icon: List },
];

export interface MarkdownEditorFieldProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  error?: string;
  rows?: number;
  required?: boolean;
}

export function MarkdownEditorField({
  label,
  value,
  onChange,
  error,
  rows = 8,
  required = false,
}: MarkdownEditorFieldProps) {
  const { t } = useTranslation('admin');
  const [tab, setTab] = useState<'write' | 'split' | 'preview'>('split');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const applyWrap = (before: string, after: string, fallback = 'text') => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${before}${fallback}${after}`);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || fallback;
    const next = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;
    onChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  };

  const applyLinePrefix = (prefix: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value ? `${value}\n` : ''}${prefix}`);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const before = value.slice(0, start);
    const needsNewline = before.length > 0 && !before.endsWith('\n');
    const insertion = `${needsNewline ? '\n' : ''}${prefix}`;
    const next = `${before}${insertion}${value.slice(start)}`;
    onChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const pos = before.length + insertion.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleToolbarAction = (action: ToolbarAction) => {
    switch (action) {
      case 'h2':
        applyLinePrefix('## ');
        break;
      case 'bold':
        applyWrap('**', '**', 'bold');
        break;
      case 'italic':
        applyWrap('*', '*', 'italic');
        break;
      case 'inlineCode':
        applyWrap('`', '`', 'x = 1');
        break;
      case 'codeBlock':
        applyWrap('\n```python\n', '\n```\n', 'print("Hello")');
        break;
      case 'list':
        applyLinePrefix('- ');
        break;
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-[var(--text)]">
          {label}
          {required && <span className="text-[var(--danger-ink)] ms-1">*</span>}
        </span>

        <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5 text-xs font-bold">
          {(['write', 'split', 'preview'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={tab === mode}
              onClick={() => setTab(mode)}
              className={cn(
                'rounded-full px-2.5 py-1 transition-colors cursor-pointer',
                tab === mode
                  ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
              )}
            >
              {mode === 'write'
                ? t('editor.markdownSource')
                : mode === 'preview'
                  ? t('editor.livePreview')
                  : t('editor.splitView')}
            </button>
          ))}
        </div>
      </div>

      {tab !== 'preview' && (
        <div
          role="toolbar"
          aria-label={t('editor.markdownSource')}
          className="flex flex-wrap items-center gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1.5"
        >
          {TOOLBAR_SPECS.map((btn) => {
            const Icon = btn.icon;
            const text = t(btn.labelKey);
            return (
              <button
                key={btn.action}
                type="button"
                onClick={() => handleToolbarAction(btn.action)}
                title={text}
                aria-label={text}
                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-bold text-[var(--text)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
              >
                <Icon className="h-3.5 w-3.5 text-[var(--brand-teal)]" aria-hidden="true" />
                <span className="hidden sm:inline">{text}</span>
              </button>
            );
          })}
        </div>
      )}

      <div
        className={cn('grid gap-3', tab === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1')}
      >
        {tab !== 'preview' && (
          <Textarea
            ref={textareaRef}
            aria-label={label}
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            error={error}
            className="font-mono text-xs sm:text-sm"
          />
        )}

        {tab !== 'write' && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 min-h-[180px] overflow-auto">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <Eye className="h-3 w-3" aria-hidden="true" />
              <span>{t('editor.livePreview')}</span>
            </div>
            <Suspense fallback={<Skeleton className="h-24 w-full" />}>
              <LazyMarkdownContent content={value || t('editor.previewPlaceholder')} />
            </Suspense>
          </div>
        )}
      </div>
    </div>
  );
}
