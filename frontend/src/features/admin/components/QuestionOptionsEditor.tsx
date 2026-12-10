import { Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, Input } from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import type { QuestionOptionInput } from '../types';

export interface QuestionOptionsEditorProps {
  options: QuestionOptionInput[];
  onChange: (next: QuestionOptionInput[]) => void;
  allowAddRemove?: boolean;
  error?: string;
}

export function QuestionOptionsEditor({
  options,
  onChange,
  allowAddRemove = true,
  error,
}: QuestionOptionsEditorProps) {
  const { t } = useTranslation('admin');

  return (
    <div className="space-y-2.5 rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-[var(--text)]">{t('editor.fields.options')}</span>
        {allowAddRemove && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
            onClick={() => onChange([...options, { optionText: '', isCorrect: false }])}
          >
            {t('editor.fields.addOption')}
          </Button>
        )}
      </div>

      {options.map((opt, idx) => (
        <div key={idx} className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={opt.isCorrect}
            onClick={() => onChange(options.map((o, oIdx) => ({ ...o, isCorrect: oIdx === idx })))}
            className={cn(
              'shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
              opt.isCorrect
                ? 'border-[var(--success-border)] bg-[var(--success-surface)] text-[var(--success-ink)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]',
            )}
          >
            {t('editor.fields.correctOption')}
          </button>

          <div className="flex-1 min-w-[200px]">
            <Input
              aria-label={`${t('editor.fields.options')} ${idx + 1}`}
              value={opt.optionText}
              onChange={(e) =>
                onChange(
                  options.map((o, oIdx) =>
                    oIdx === idx ? { ...o, optionText: e.target.value } : o,
                  ),
                )
              }
            />
          </div>

          {allowAddRemove && options.length > 2 && (
            <button
              type="button"
              aria-label={`${t('common.delete')} ${idx + 1}`}
              onClick={() => onChange(options.filter((_, oIdx) => oIdx !== idx))}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--danger-ink)] hover:bg-[var(--danger-surface)] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      ))}

      {error && <p className="text-xs font-bold text-[var(--danger-ink)]">{error}</p>}
    </div>
  );
}
