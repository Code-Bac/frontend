import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Code2,
  FileText,
  HelpCircle,
  LogIn,
  Menu,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { prefetchRoute } from '../../app/router/prefetchRoutes';
import { LanguageToggle } from '../../components/layout/LanguageToggle';
import { ThemeToggle } from '../../components/layout/ThemeToggle';
import { BrandLogo, Button, Chip, Drawer, Modal } from '../../components/ui';
import { cn } from '../../lib/utils/cn';
import { HeroSection } from './HeroSection';

const LazyLandingSections = lazy(() =>
  import('./LandingSections').then((m) => ({ default: m.LandingSections })),
);

export function LandingPage() {
  const { t, i18n } = useTranslation('landing');
  const isAr = i18n.language.startsWith('ar');
  const scrollBarRef = useRef<HTMLDivElement>(null);
  const ambientOrbsRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [modalState, setModalState] = useState<{
    open: boolean;
    title: string;
    badge: string;
    desc: string;
    snippet: string;
  }>({ open: false, title: '', badge: '', desc: '', snippet: '' });
  const [modalPlaying, setModalPlaying] = useState(true);
  const [scrubPct, setScrubPct] = useState(35);

  useEffect(() => {
    let rafId: number | null = null;

    const updateScrollVisuals = () => {
      rafId = null;
      const top = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.max(0, Math.min(1, top / docHeight)) : 0;

      if (scrollBarRef.current) {
        scrollBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (ambientOrbsRef.current) {
        ambientOrbsRef.current.style.setProperty('--landing-scroll-pct', (ratio * 100).toFixed(2));
      }

      const nextScrolled = top > 24;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScrollVisuals);
      }
    };

    updateScrollVisuals();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  useEffect(() => {
    if (!modalState.open || !modalPlaying) return undefined;
    const id = window.setInterval(() => {
      setScrubPct((prev) => (prev >= 100 ? 0 : prev + 0.8));
    }, 120);
    return () => window.clearInterval(id);
  }, [modalState.open, modalPlaying]);

  const openModal = useCallback((title: string, badge: string, desc: string, snippet?: string) => {
    setModalPlaying(true);
    setScrubPct(0);
    setModalState({
      open: true,
      title,
      badge,
      desc,
      snippet:
        snippet ??
        `for step in range(1, 5):\n    print("Step", step)\n\n# Output: Step 1, Step 2, Step 3, Step 4`,
    });
  }, []);

  return (
    <div className="relative min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      {/* Scroll progress bar (GPU-composited scaleX, zero React re-renders on scroll) */}
      <div aria-hidden="true" className="fixed top-0 inset-x-0 z-[100] h-[3px]">
        <div
          ref={scrollBarRef}
          className="h-full w-full origin-left rtl:origin-right"
          style={{
            transform: 'scaleX(0)',
            background: 'var(--gradient-scroll-progress)',
          }}
        />
      </div>

      {/* Subtle sticky ambient parallax shapes on wide viewports */}
      <div
        ref={ambientOrbsRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] hidden overflow-hidden xl:block"
      >
        <div
          className="ambient-orb absolute top-[18vh] start-6 h-48 w-48 rounded-full bg-[var(--ice-halo)]"
          style={{
            transform: 'translate3d(0, calc(var(--landing-scroll-pct, 0) * 0.45px), 0)',
          }}
        />
        <div
          className="ambient-orb absolute top-[52vh] end-8 h-56 w-56 rounded-full bg-[var(--lavender-card)]"
          style={{
            transform: 'translate3d(0, calc(var(--landing-scroll-pct, 0) * -0.35px), 0)',
          }}
        />
        <div
          className="ambient-orb absolute bottom-[12vh] start-12 h-40 w-40 rounded-full bg-[var(--butter-pill)]"
          style={{
            transform: 'translate3d(0, calc(var(--landing-scroll-pct, 0) * -0.25px), 0)',
          }}
        />
        <svg
          className="spin-gentle absolute top-[84vh] start-10 h-5 w-5 text-[var(--brand-teal)] opacity-45"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
        </svg>
        <div className="float-orbit-b absolute top-[86vh] end-12 h-5 w-5 rounded-full border-2 border-[var(--border)] bg-[var(--butter-surface)] opacity-60" />
      </div>

      {/* Sticky Dark Bezel Navigation overlaid cleanly on Hero */}
      <div className="relative z-10 grid grid-cols-1">
        <header className="pointer-events-none sticky top-3 z-50 col-start-1 row-start-1 row-span-2 self-start px-3 sm:px-6">
          <nav
            aria-label="Landing navigation"
            className={cn(
              'pointer-events-auto mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full border border-[var(--bezel-border)] bg-[var(--bezel)] px-3.5 py-2.5 text-[var(--text-on-bezel)] shadow-bezel transition-all sm:px-6 sm:py-3',
              scrolled && 'nav-scrolled',
            )}
          >
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-label={t('mobileNav.openMenu')}
                aria-expanded={mobileNavOpen}
                onClick={() => setMobileNavOpen(true)}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--bezel-border)] bg-white/5 text-[var(--text-on-bezel)] transition-colors hover:bg-white/15 lg:hidden cursor-pointer"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href="#heroSection"
                className="shrink-0 text-[var(--text-on-bezel)] transition-colors hover:text-[var(--ice-halo)]"
              >
                <BrandLogo size="sm" className="sm:text-lg" />
              </a>
            </div>

            <div className="hidden items-center gap-5 text-xs font-medium text-[var(--text-muted-on-bezel)] lg:flex">
              <a
                href="#tracks"
                className="flex items-center gap-1.5 py-1 transition-colors hover:text-white"
              >
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('navTracks')}</span>
              </a>
              <a
                href="#sandbox"
                className="flex items-center gap-1.5 py-1 transition-colors hover:text-white"
              >
                <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('navSandbox')}</span>
              </a>
              <a
                href="#workspace-preview"
                className="flex items-center gap-1.5 py-1 transition-colors hover:text-white"
              >
                <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('navLeaderboard')}</span>
              </a>
              <a
                href="#flashcards"
                className="flex items-center gap-1.5 py-1 transition-colors hover:text-white"
              >
                <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('navFlashcards')}</span>
              </a>
              <a
                href="#faq"
                className="flex items-center gap-1.5 py-1 transition-colors hover:text-white"
              >
                <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('navFaq')}</span>
              </a>
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-2.5">
              <ThemeToggle variant="bezel" className="px-2 sm:px-3" />
              <LanguageToggle variant="bezel" />
              <Link
                to="/login"
                onPointerEnter={() => prefetchRoute('/login')}
                onFocus={() => prefetchRoute('/login')}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-1 text-[11px] sm:text-xs font-semibold text-[var(--text-muted-on-bezel)] transition-colors hover:bg-white/10 hover:text-[var(--text-on-bezel)] sm:px-3 sm:py-1.5"
              >
                <LogIn className="hidden sm:inline h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('logIn')}</span>
              </Link>
              <Link
                to="/register"
                onPointerEnter={() => prefetchRoute('/register')}
                onFocus={() => prefetchRoute('/register')}
                className="shrink-0 whitespace-nowrap rounded-full bg-[var(--child-of-light)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--vantablack)] transition-transform hover:bg-[var(--ice-halo)] active:scale-95 sm:px-4 sm:py-2 sm:text-sm"
              >
                {t('startFree')}
              </Link>
            </div>
          </nav>
        </header>

        <div className="col-start-1 row-start-1 min-w-0">
          <HeroSection onOpenModal={openModal} />
        </div>
        <div className="col-start-1 row-start-2 min-w-0">
          <Suspense fallback={<div className="min-h-screen" aria-hidden="true" />}>
            <LazyLandingSections onOpenModal={openModal} />
          </Suspense>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <Drawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        title={t('mobileNav.title')}
        size="md"
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold text-[var(--text-muted)] px-1">
              {t('mobileNav.sectionsTitle')}
            </h3>
            <div className="flex flex-col gap-1.5">
              {[
                { href: '#tracks', label: t('navTracks'), icon: BookOpen },
                { href: '#sandbox', label: t('navSandbox'), icon: Code2 },
                { href: '#workspace-preview', label: t('navLeaderboard'), icon: Trophy },
                { href: '#flashcards', label: t('navFlashcards'), icon: FileText },
                { href: '#faq', label: t('navFaq'), icon: HelpCircle },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-sm font-bold text-[var(--text)] transition-colors hover:border-[var(--brand-teal)]"
                  >
                    <Icon
                      className="h-4 w-4 shrink-0 text-[var(--brand-teal)]"
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
            <h3 className="text-xs font-extrabold text-[var(--text-muted)] px-1">
              {t('mobileNav.accountTitle')}
            </h3>
            <div className="flex flex-col gap-2">
              <Link
                to="/register"
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex min-h-10 items-center justify-center rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-bold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
              >
                {t('startFree')}
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-5 py-2.5 text-sm font-bold text-[var(--text)] hover:border-[var(--brand-teal)]"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{t('logIn')}</span>
              </Link>
              <div className="flex items-center justify-center gap-4 pt-2 text-xs font-bold text-[var(--text-secondary)]">
                <Link
                  to="/privacy"
                  onClick={() => setMobileNavOpen(false)}
                  className="inline-flex items-center gap-1 hover:text-[var(--text)]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('footerLinks.privacyPolicy')}</span>
                </Link>
                <Link
                  to="/terms"
                  onClick={() => setMobileNavOpen(false)}
                  className="inline-flex items-center gap-1 hover:text-[var(--text)]"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('footerLinks.termsOfUse')}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Drawer>

      <Modal
        open={modalState.open}
        onClose={() => setModalState((s) => ({ ...s, open: false }))}
        title={modalState.title}
        badge={<Chip variant="lavender">{modalState.badge}</Chip>}
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setModalState((s) => ({ ...s, open: false }))}
            >
              {t('close', { ns: 'common' })}
            </Button>
            <a
              href="#sandbox"
              onClick={() => setModalState((s) => ({ ...s, open: false }))}
              className="inline-flex min-h-9 items-center justify-center rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
            >
              {t('modalPractice')}
            </a>
          </>
        }
      >
        <div
          className="mb-4 overflow-hidden rounded-2xl bg-[var(--bezel)] p-5 text-[var(--text-on-bezel)]"
          dir="ltr"
        >
          <div
            dir={isAr ? 'rtl' : 'ltr'}
            className={cn(
              'mb-3 flex items-center justify-between text-[11px] font-semibold text-[var(--text-muted-on-bezel)]',
              !isAr && 'font-mono',
            )}
          >
            <span>{t('modalWalkthrough')}</span>
            <button
              type="button"
              onClick={() => setModalPlaying((p) => !p)}
              className="cursor-pointer font-bold text-[var(--butter-pill)] hover:text-white"
            >
              {modalPlaying ? t('modalPlaying') : t('modalPaused')}
            </button>
          </div>
          <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[var(--ice-halo)]">
            {modalState.snippet.split('\n').map((line, index, lines) => {
              const activeLine = Math.min(
                lines.length - 1,
                Math.floor((scrubPct / 100) * lines.length),
              );
              const isHighlighted = index === activeLine && line.trim().length > 0;
              return (
                <span
                  key={`${index}-${line}`}
                  className={cn(
                    'block rounded px-2 py-0.5 transition-colors duration-200',
                    isHighlighted ? 'bg-white/10 text-white' : 'text-[var(--ice-halo)]',
                  )}
                >
                  {line || ' '}
                </span>
              );
            })}
          </pre>
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-[var(--lavender-card)] transition-all duration-150"
              style={{ width: `${scrubPct}%` }}
            />
          </div>
        </div>
        <p>{modalState.desc}</p>
      </Modal>
    </div>
  );
}
