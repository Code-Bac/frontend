import { useEffect, useState } from 'react';
import { BookOpen, Code2, FileText, HelpCircle, LogIn, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LanguageToggle } from '../../components/layout/LanguageToggle';
import { ThemeToggle } from '../../components/layout/ThemeToggle';
import { BrandLogo, Button, Chip, Modal } from '../../components/ui';
import { cn } from '../../lib/utils/cn';
import { HeroSection } from './HeroSection';
import { LandingSections } from './LandingSections';

export function LandingPage() {
  const { t } = useTranslation('landing');
  const [scrollPct, setScrollPct] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  const [modalState, setModalState] = useState<{
    open: boolean;
    title: string;
    badge: string;
    desc: string;
  }>({ open: false, title: '', badge: '', desc: '' });
  const [modalPlaying, setModalPlaying] = useState(true);
  const [scrubPct, setScrubPct] = useState(35);

  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(docHeight > 0 ? (top / docHeight) * 100 : 0);
      setScrolled(top > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!modalState.open || !modalPlaying) return undefined;
    const id = window.setInterval(() => {
      setScrubPct((prev) => (prev >= 100 ? 0 : prev + 0.8));
    }, 120);
    return () => window.clearInterval(id);
  }, [modalState.open, modalPlaying]);

  const openModal = (title: string, badge: string, desc: string) => {
    setModalPlaying(true);
    setScrubPct(35);
    setModalState({ open: true, title, badge, desc });
  };

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      {/* Scroll progress bar */}
      <div aria-hidden="true" className="fixed top-0 inset-x-0 z-[100] h-[3px]">
        <div
          className="h-full transition-[width] duration-75"
          style={{
            width: `${scrollPct}%`,
            background: 'var(--gradient-scroll-progress)',
          }}
        />
      </div>

      {/* Sticky Dark Bezel Navigation overlaid cleanly on Hero */}
      <div className="grid grid-cols-1">
        <header className="pointer-events-none sticky top-3 z-50 col-start-1 row-start-1 row-span-2 self-start px-3 sm:px-6">
          <nav
            aria-label="Landing navigation"
            className={cn(
              'pointer-events-auto mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full border border-[var(--bezel-border)] bg-[var(--bezel)] px-3.5 py-2.5 text-[var(--text-on-bezel)] shadow-bezel transition-all sm:px-6 sm:py-3',
              scrolled && 'nav-scrolled',
            )}
          >
            <a
              href="#heroSection"
              className="shrink-0 text-[var(--text-on-bezel)] transition-colors hover:text-[var(--ice-halo)]"
            >
              <BrandLogo size="sm" className="sm:text-lg" />
            </a>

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
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-1 text-[11px] sm:text-xs font-semibold text-[var(--text-muted-on-bezel)] transition-colors hover:bg-white/10 hover:text-[var(--text-on-bezel)] sm:px-3 sm:py-1.5"
              >
                <LogIn className="hidden sm:inline h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('logIn')}</span>
              </Link>
              <Link
                to="/register"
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
          <LandingSections onOpenModal={openModal} />
        </div>
      </div>

      <Modal
        open={modalState.open}
        onClose={() => setModalState((s) => ({ ...s, open: false }))}
        title={modalState.title}
        badge={
          <Chip variant="lavender" mono>
            {modalState.badge}
          </Chip>
        }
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
          <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-[var(--text-muted-on-bezel)]">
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
            {`for i in range(1, 5):
    for j in range(i):
        print("*", end="")
    print()`}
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
