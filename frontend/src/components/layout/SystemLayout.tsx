import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo, Card } from '../ui';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';

export function SystemLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className="relative min-h-dvh flex flex-col px-4 py-5 sm:px-6"
      style={{ background: 'var(--gradient-hero)' }}
    >
      <header className="mx-auto w-full max-w-5xl">
        <nav className="flex items-center justify-between gap-3 rounded-full bg-[var(--bezel)] px-4 py-2.5 text-[var(--text-on-bezel)] shadow-bezel border border-[var(--bezel-border)]">
          <Link to="/" className="text-[var(--text-on-bezel)] hover:text-[var(--ice-halo)]">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle variant="bezel" />
            <LanguageToggle variant="bezel" />
          </div>
        </nav>
      </header>

      <main className="flex flex-1 items-center justify-center py-10">
        <Card variant="default" padding="lg" className="w-full max-w-xl text-center shadow-bezel">
          {children}
        </Card>
      </main>
    </div>
  );
}
