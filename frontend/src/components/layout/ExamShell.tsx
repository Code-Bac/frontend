import { Outlet } from 'react-router-dom';
import { BrandLogo } from '../ui';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';

/** Distraction-free shell used during active timed mock exams (no app navigation). */
export function ExamShell() {
  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bezel)] px-4 py-3 text-[var(--text-on-bezel)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <BrandLogo size="sm" />
          <div className="flex items-center gap-2">
            <LanguageToggle variant="bezel" />
            <ThemeToggle variant="bezel" />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
