import { CheckCircle2, Circle, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../lib/utils/cn';
import { evaluatePassword } from '../../../lib/validation/password';

export function PasswordChecklist({ password }: { password: string }) {
  const { t } = useTranslation('auth');
  const checks = evaluatePassword(password);
  const hasTyped = password.length > 0;

  const items: Array<{ key: keyof typeof checks; label: string; prohibition?: boolean }> = [
    { key: 'minLength', label: t('passwordRules.minLength') },
    { key: 'hasUpper', label: t('passwordRules.hasUpper') },
    { key: 'hasLower', label: t('passwordRules.hasLower') },
    { key: 'hasNumber', label: t('passwordRules.hasNumber') },
    { key: 'hasSpecial', label: t('passwordRules.hasSpecial') },
    { key: 'noArabic', label: t('passwordRules.noArabic'), prohibition: true },
    { key: 'notCommon', label: t('passwordRules.notCommon'), prohibition: true },
  ];

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5">
      <p className="mb-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
        {t('passwordRules.title')}
      </p>
      <ul className="grid grid-cols-1 gap-1.5">
        {items.map((item) => {
          const passed = checks[item.key];
          const status = !hasTyped ? 'idle' : passed ? 'pass' : item.prohibition ? 'fail' : 'idle';

          return (
            <li
              key={item.key}
              data-status={status}
              className={cn(
                'flex items-center gap-2 text-xs font-semibold transition-colors',
                status === 'pass'
                  ? 'text-[var(--success-ink)]'
                  : status === 'fail'
                    ? 'text-[var(--danger-ink)]'
                    : 'text-[var(--text-muted)]',
              )}
            >
              {status === 'pass' ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : status === 'fail' ? (
                <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Circle className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
              )}
              <span>{item.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
