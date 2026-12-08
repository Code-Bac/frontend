import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../app/providers/ThemeProvider';
import { cn } from '../../lib/utils/cn';
import type { ThemePreference } from '../../lib/theme/theme';

export function ThemeToggle({
  variant = 'surface',
  className,
}: {
  variant?: 'bezel' | 'surface';
  className?: string;
}) {
  const { t } = useTranslation('common');
  const { preference, resolvedTheme, cycleTheme } = useTheme();

  const Icon = preference === 'system' ? Monitor : resolvedTheme === 'dark' ? Moon : Sun;
  const labelKey =
    preference === 'system' ? 'theme.system' : preference === 'dark' ? 'theme.dark' : 'theme.light';

  return (
    <button
      type="button"
      onClick={cycleTheme}
      title={`${t('theme.toggle')}: ${t(labelKey)}`}
      aria-label={`${t('theme.toggle')} (${t(labelKey)})`}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 cursor-pointer',
        variant === 'bezel'
          ? 'bg-[var(--surface-teal)] hover:bg-[var(--surface-teal-hover)] text-[var(--text-on-bezel)] border border-[var(--bezel-border)]'
          : 'bg-[var(--surface)] hover:bg-[var(--surface-subtle)] text-[var(--text)] border border-[var(--border)]',
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">{t(labelKey)}</span>
    </button>
  );
}

export function ThemeSelector({ className }: { className?: string }) {
  const { t } = useTranslation('common');
  const { preference, setTheme } = useTheme();

  const options: Array<{ value: ThemePreference; label: string; icon: typeof Sun }> = [
    { value: 'light', label: t('theme.light'), icon: Sun },
    { value: 'dark', label: t('theme.dark'), icon: Moon },
    { value: 'system', label: t('theme.system'), icon: Monitor },
  ];

  return (
    <div
      role="radiogroup"
      aria-label={t('theme.label')}
      className={cn(
        'inline-flex rounded-full bg-[var(--surface-subtle)] p-1 border border-[var(--border-subtle)]',
        className,
      )}
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const checked = preference === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => setTheme(opt.value)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer',
              checked
                ? 'bg-[var(--primary)] text-[var(--primary-fg)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
            )}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
