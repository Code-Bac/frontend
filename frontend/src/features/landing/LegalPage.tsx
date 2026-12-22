import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LanguageToggle } from '../../components/layout/LanguageToggle';
import { ThemeToggle } from '../../components/layout/ThemeToggle';
import { BrandLogo, Card, Chip } from '../../components/ui';
import { buttonClasses } from '../../components/ui/buttonStyles';

interface LegalSection {
  title: string;
  body: string;
}

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const { t } = useTranslation('landing');
  const isPrivacy = kind === 'privacy';
  const Icon = isPrivacy ? ShieldCheck : FileText;

  const rawSections = t(`legal.${kind}.sections`, { returnObjects: true });
  const sections: LegalSection[] = Array.isArray(rawSections) ? rawSections : [];

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)] flex flex-col">
      <header className="sticky top-3 z-40 px-3 sm:px-6 pt-3">
        <nav
          aria-label="Legal navigation"
          className="mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-full border border-[var(--bezel-border)] bg-[var(--bezel)] px-4 py-2.5 text-[var(--text-on-bezel)] shadow-bezel sm:px-6"
        >
          <Link
            to="/"
            className="shrink-0 text-[var(--text-on-bezel)] transition-colors hover:text-[var(--ice-halo)]"
          >
            <BrandLogo size="sm" className="sm:text-lg" />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <ThemeToggle variant="bezel" className="px-2 sm:px-3" />
            <LanguageToggle variant="bezel" />
            <Link
              to="/"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-[var(--text-on-bezel)] transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              <span>{t('legal.backHome')}</span>
            </Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14 space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Chip variant={isPrivacy ? 'ice' : 'lavender'} size="sm">
              <Icon className="h-3.5 w-3.5 me-1 inline" aria-hidden="true" />
              {t('footerLegal.badge')}
            </Chip>
            <Chip variant="neutral" size="sm">
              {t('legal.updatedAt')}
            </Chip>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text)]">
            {t(`legal.${kind}.title`)}
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
            {t(`legal.${kind}.subtitle`)}
          </p>
        </div>

        <div className="space-y-4">
          {sections.map((section) => (
            <Card key={section.title} padding="lg" className="space-y-2">
              <h2 className="text-base sm:text-lg font-extrabold text-[var(--text)]">
                {section.title}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{section.body}</p>
            </Card>
          ))}
        </div>

        <Card
          padding="md"
          className="flex flex-wrap items-center justify-between gap-3 bg-[var(--surface-subtle)]"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={isPrivacy ? '/terms' : '/privacy'}
              className={buttonClasses({ variant: 'outline', size: 'sm' })}
            >
              {isPrivacy ? t('legal.switchToTerms') : t('legal.switchToPrivacy')}
            </Link>
            <Link to="/" className={buttonClasses({ variant: 'ghost', size: 'sm' })}>
              {t('legal.backHome')}
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/login" className={buttonClasses({ variant: 'ghost', size: 'sm' })}>
              {t('logIn')}
            </Link>
            <Link to="/register" className={buttonClasses({ variant: 'primary', size: 'sm' })}>
              {t('startFree')}
            </Link>
          </div>
        </Card>
      </main>
    </div>
  );
}
