import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Chip } from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';

const CODE_FIELDS = new Set(['starterCode', 'solutionCode']);
const LTR_FIELDS = new Set(['youtubeUrl', 'url', 'subjectId', 'unitId', 'lessonId']);

export function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export function RevisionDiffValue({
  field,
  value,
  muted = false,
}: {
  field: string;
  value: unknown;
  muted?: boolean;
}) {
  const { t } = useTranslation('reviewer');

  if (value === undefined || value === null || value === '') {
    return <span className="text-xs text-[var(--text-muted)]">—</span>;
  }

  if (CODE_FIELDS.has(field) && typeof value === 'string') {
    return (
      <pre
        dir="ltr"
        className="overflow-x-auto rounded-xl border border-[var(--bezel-border)] bg-[var(--bezel-console)] p-3 font-mono text-xs text-[var(--ice-halo)]"
      >
        {value}
      </pre>
    );
  }

  if (field === 'options' && Array.isArray(value)) {
    return (
      <ul className="space-y-1.5">
        {value.map((opt, idx) => {
          if (!isRecord(opt)) return null;
          const text = String(opt.optionText ?? '');
          const isCorrect = Boolean(opt.isCorrect);
          return (
            <li
              key={String(opt.id ?? idx)}
              className={cn(
                'flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-xs',
                isCorrect
                  ? 'border-[var(--success-border)] bg-[var(--success-surface)] text-[var(--success-ink)] font-bold'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text)]',
              )}
            >
              <span className="min-w-0 break-words" dir="auto">
                <span className="font-mono font-bold me-1.5">{String.fromCharCode(65 + idx)}.</span>
                {text}
              </span>
              {isCorrect && (
                <Chip variant="success" size="sm">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  <span>{t('detail.structured.correctTag')}</span>
                </Chip>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  if ((field === 'testCases' || field === 'visibleTestCases') && Array.isArray(value)) {
    return (
      <div className="space-y-2">
        {value.map((tc, idx) => {
          if (!isRecord(tc)) return null;
          const isHidden = Boolean(tc.isHidden);
          return (
            <div
              key={String(tc.id ?? idx)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-2.5 text-xs space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-[var(--text-muted)]" dir="ltr">
                  #{idx + 1}
                </span>
                {isHidden && (
                  <Chip variant="lavender" size="sm">
                    {t('detail.structured.hiddenTag')}
                  </Chip>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <span className="text-[11px] font-bold text-[var(--text-muted)]">
                    {t('detail.structured.inputLabel')}:{' '}
                  </span>
                  <code dir="ltr" className="font-mono text-[var(--text)] break-all">
                    {String(tc.input ?? '')}
                  </code>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-[var(--text-muted)]">
                    {t('detail.structured.outputLabel')}:{' '}
                  </span>
                  <code dir="ltr" className="font-mono text-[var(--brand-teal)] break-all">
                    {String(tc.expectedOutput ?? '')}
                  </code>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (field === 'hints' && Array.isArray(value)) {
    return (
      <ol className="space-y-1.5 text-xs">
        {value.map((hint, idx) => (
          <li
            key={idx}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2.5 py-1.5"
          >
            <span className="font-bold text-[var(--brand-teal)] me-1.5">
              {t('detail.structured.hintNumber', { num: idx + 1 })}:
            </span>
            <span className="text-[var(--text)]" dir="auto">
              {String(hint)}
            </span>
          </li>
        ))}
      </ol>
    );
  }

  if (Array.isArray(value) && value.every((item) => typeof item === 'string')) {
    return (
      <div className="flex flex-wrap gap-1.5">
        {value.map((item, idx) => (
          <Chip key={`${item}-${idx}`} variant="neutral" size="sm">
            <span className="font-mono" dir="ltr">
              {item}
            </span>
          </Chip>
        ))}
      </div>
    );
  }

  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    const text = String(value);
    const isLtr = LTR_FIELDS.has(field) || typeof value === 'number';
    return (
      <p
        dir={isLtr ? 'ltr' : 'auto'}
        className={cn(
          'whitespace-pre-wrap break-words text-xs sm:text-sm leading-relaxed',
          isLtr && 'font-mono text-xs',
          muted ? 'text-[var(--text-secondary)]' : 'text-[var(--text)]',
        )}
      >
        {text}
      </p>
    );
  }

  return (
    <pre
      dir="ltr"
      className={cn(
        'whitespace-pre-wrap break-words font-mono text-xs',
        muted ? 'text-[var(--text-secondary)]' : 'text-[var(--text)]',
      )}
    >
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

