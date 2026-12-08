import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils/cn';

export function LanguageToggle({
  variant = 'bezel',
  className,
}: {
  variant?: 'bezel' | 'surface';
  className?: string;
}) {
  const { i18n, t } = useTranslation('common');
  const isArabic = i18n.language === 'ar';

  const handleToggle = () => {
    void i18n.changeLanguage(isArabic ? 'en' : 'ar');
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={t('language.label')}
      aria-label={`${t('language.label')}: ${isArabic ? 'English' : 'العربية'}`}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold transition-all active:scale-95 cursor-pointer',
        variant === 'bezel'
          ? 'bg-[var(--surface-teal)] hover:bg-[var(--surface-teal-hover)] text-[var(--text-on-bezel)] border border-[var(--bezel-border)]'
          : 'bg-[var(--surface)] hover:bg-[var(--surface-subtle)] text-[var(--text)] border border-[var(--border)]',
        className,
      )}
    >
      <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">{t('language.toggleLabel')}</span>
      <span className="sm:hidden">{isArabic ? t('language.en') : t('language.ar')}</span>
    </button>
  );
}
