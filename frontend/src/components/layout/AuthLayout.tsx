import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BrandLogo, Card } from '../ui';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';

export function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common');

  return (
    <div
      className="relative min-h-dvh flex flex-col overflow-hidden px-4 py-5 sm:px-6"
      style={{ background: 'var(--gradient-hero)' }}
    >
      {/* Ambient floating blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="blob-drift-a absolute -top-24 -start-16 h-72 w-72 rounded-full bg-[var(--ice-halo)] blur-3xl"
          style={{ opacity: 'var(--orb-opacity)' }}
        />
        <div
          className="blob-drift-b absolute top-1/3 -end-20 h-72 w-72 rounded-full bg-[var(--lavender-card)] blur-3xl"
          style={{ opacity: 'var(--orb-opacity)' }}
        />
      </div>

      {/* Top floating bezel header */}
      <header className="relative z-10 mx-auto w-full max-w-5xl">
        <nav className="flex items-center justify-between gap-3 rounded-full bg-[var(--bezel)] px-4 py-2.5 text-[var(--text-on-bezel)] shadow-bezel border border-[var(--bezel-border)]">
          <Link
            to="/"
            className="flex items-center gap-2 text-[var(--text-on-bezel)] hover:text-[var(--ice-halo)] transition-colors"
          >
            <BrandLogo />
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle variant="bezel" />
            <LanguageToggle variant="bezel" />
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-[var(--text-muted-on-bezel)] hover:text-[var(--text-on-bezel)] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              <span>{t('backHome')}</span>
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center py-8 sm:py-12">
        <div className="w-full max-w-md">
          <Card variant="default" padding="lg" className="shadow-bezel">
            {children}
          </Card>
        </div>
      </main>
    </div>
  );
}
