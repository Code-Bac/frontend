import { useEffect, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  ChevronDown,
  Code2,
  Flame,
  Home,
  LogOut,
  MessageSquare,
  Search,
  Trophy,
  User,
  Zap,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider';
import { useToast } from '../../app/providers/ToastProvider';
import { cn } from '../../lib/utils/cn';
import { BrandLogo, ClayAvatar } from '../ui';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';

export function StudentShell() {
  const { t } = useTranslation('student');
  const { user, streak, logout } = useAuth();
  const { pushToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [practicePath, setPracticePath] = useState<string | null>(null);
  const [mobilePracticePath, setMobilePracticePath] = useState<string | null>(null);
  const [avatarMenuPath, setAvatarMenuPath] = useState<string | null>(null);

  const practiceOpen = practicePath === location.pathname;
  const mobilePracticeOpen = mobilePracticePath === location.pathname;
  const avatarMenuOpen = avatarMenuPath === location.pathname;

  const practiceRef = useRef<HTMLDivElement>(null);
  const mobilePracticeRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (practiceRef.current && !practiceRef.current.contains(e.target as Node)) {
        setPracticePath(null);
      }
      if (mobilePracticeRef.current && !mobilePracticeRef.current.contains(e.target as Node)) {
        setMobilePracticePath(null);
      }
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setAvatarMenuPath(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPracticePath(null);
        setMobilePracticePath(null);
        setAvatarMenuPath(null);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const handleSearchClick = () => {
    pushToast({
      tone: 'info',
      title: `${t('nav.search')} (Ctrl+K)`,
      description: t('shell.phase2Notice'),
    });
  };

  const isPracticeRoute =
    location.pathname.startsWith('/app/question-bank') ||
    location.pathname.startsWith('/app/quizzes') ||
    location.pathname.startsWith('/app/mock-exams');

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap',
      isActive
        ? 'bg-[var(--surface-teal)] text-[var(--text-on-bezel)]'
        : 'text-[var(--text-muted-on-bezel)] hover:text-[var(--text-on-bezel)]',
    );

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg)] text-[var(--text)] pb-20 lg:pb-0">
      {/* Top Floating Dark Bezel Navbar */}
      <header className="sticky top-2 sm:top-3 z-40 px-3 sm:px-6 pt-2">
        <nav
          aria-label={t('shell.primaryNavLabel')}
          className="mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full bg-[var(--bezel)] px-3.5 sm:px-5 py-2 text-[var(--text-on-bezel)] shadow-bezel border border-[var(--bezel-border)]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/app/dashboard"
              className="shrink-0 text-[var(--text-on-bezel)] hover:text-[var(--ice-halo)] transition-colors"
            >
              <BrandLogo size="sm" />
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              <NavLink to="/app/dashboard" className={navLinkClass}>
                <Home className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('nav.dashboard')}</span>
              </NavLink>
              <NavLink to="/app/curriculum" className={navLinkClass}>
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('nav.curriculum')}</span>
              </NavLink>

              <div className="relative" ref={practiceRef}>
                <button
                  type="button"
                  aria-expanded={practiceOpen}
                  aria-haspopup="menu"
                  onClick={() =>
                    setPracticePath((p) => (p === location.pathname ? null : location.pathname))
                  }
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    isPracticeRoute
                      ? 'bg-[var(--surface-teal)] text-[var(--text-on-bezel)]'
                      : 'text-[var(--text-muted-on-bezel)] hover:text-[var(--text-on-bezel)]',
                  )}
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('nav.practice')}</span>
                  <ChevronDown
                    className={cn('h-3 w-3 transition-transform', practiceOpen && 'rotate-180')}
                    aria-hidden="true"
                  />
                </button>

                {practiceOpen && (
                  <div
                    role="menu"
                    className="absolute start-0 top-full mt-2 w-48 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--text)] shadow-bezel animate-pop"
                  >
                    <Link
                      to="/app/question-bank"
                      role="menuitem"
                      className="block rounded-xl px-3 py-2 text-xs font-bold hover:bg-[var(--surface-subtle)]"
                    >
                      {t('nav.questionBank')}
                    </Link>
                    <Link
                      to="/app/quizzes"
                      role="menuitem"
                      className="block rounded-xl px-3 py-2 text-xs font-bold hover:bg-[var(--surface-subtle)]"
                    >
                      {t('nav.quizzes')}
                    </Link>
                    <Link
                      to="/app/mock-exams"
                      role="menuitem"
                      className="block rounded-xl px-3 py-2 text-xs font-bold hover:bg-[var(--surface-subtle)]"
                    >
                      {t('nav.mockExams')}
                    </Link>
                  </div>
                )}
              </div>

              <NavLink to="/app/community" className={navLinkClass}>
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('nav.community')}</span>
              </NavLink>
              <NavLink to="/app/leaderboard" className={navLinkClass}>
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('nav.leaderboard')}</span>
              </NavLink>
            </div>
          </div>

          {/* Right Cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleSearchClick}
              aria-label={t('nav.search')}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--bezel-input-bg)] border border-[var(--bezel-border)] px-2.5 text-xs text-[var(--text-muted-on-bezel)] hover:text-[var(--text-on-bezel)] transition-colors cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden xl:inline font-mono text-[10px]">Ctrl+K</span>
            </button>

            <span
              className="inline-flex items-center gap-1 rounded-full bg-[var(--butter-surface)] px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--butter-ink)]"
              title={t('shell.streak', { count: streak?.current ?? 0 })}
            >
              <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{streak?.current ?? 0}</span>
            </span>

            <span
              className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[var(--ice-halo-surface)] px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--ice-halo-ink)]"
              title={t('shell.points', { count: user?.totalPoints ?? 0 })}
            >
              <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{user?.totalPoints ?? 0}</span>
            </span>

            <div className="hidden md:flex">
              <LanguageToggle variant="bezel" />
            </div>
            <ThemeToggle variant="bezel" className="px-2 sm:px-3" />

            {/* Avatar menu */}
            <div className="relative" ref={avatarRef}>
              <button
                type="button"
                aria-expanded={avatarMenuOpen}
                aria-haspopup="menu"
                aria-label={user?.fullName || t('nav.profile')}
                onClick={() =>
                  setAvatarMenuPath((p) => (p === location.pathname ? null : location.pathname))
                }
                className="flex items-center gap-1.5 rounded-full p-0.5 pe-2 hover:bg-[var(--surface-teal)] transition-colors cursor-pointer"
              >
                <span className="h-8 w-8 overflow-hidden rounded-full bg-[var(--lavender-surface)] ring-2 ring-[var(--bezel-border)]">
                  <ClayAvatar avatarKey={user?.avatarKey || 'youssef'} className="h-8 w-8" />
                </span>
                <ChevronDown
                  className="h-3 w-3 text-[var(--text-muted-on-bezel)]"
                  aria-hidden="true"
                />
              </button>

              {avatarMenuOpen && (
                <div
                  role="menu"
                  className="absolute end-0 top-full mt-2 w-52 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--text)] shadow-bezel animate-pop"
                >
                  <div className="px-3 py-2 border-b border-[var(--border-subtle)] mb-1">
                    <p className="text-xs font-extrabold truncate">{user?.fullName}</p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/app/progress"
                    role="menuitem"
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold hover:bg-[var(--surface-subtle)]"
                  >
                    <BarChart3 className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
                    <span>{t('nav.progress')}</span>
                  </Link>
                  <Link
                    to="/app/achievements"
                    role="menuitem"
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold hover:bg-[var(--surface-subtle)]"
                  >
                    <Award className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
                    <span>{t('nav.badges')}</span>
                  </Link>
                  <Link
                    to="/app/profile"
                    role="menuitem"
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold hover:bg-[var(--surface-subtle)]"
                  >
                    <User className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
                    <span>{t('nav.profile')}</span>
                  </Link>
                  <div className="my-1 border-t border-[var(--border-subtle)] md:hidden px-2 py-1">
                    <LanguageToggle variant="surface" className="w-full justify-center" />
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[var(--danger-ink)] hover:bg-[var(--danger-surface)] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{t('nav.logout')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      {/* Mobile Practice Wrapper (sheet + bottom bar) */}
      <div ref={mobilePracticeRef} className="lg:hidden">
        {mobilePracticeOpen && (
          <div className="fixed inset-x-4 bottom-20 z-40 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-bezel animate-pop">
            <Link
              to="/app/question-bank"
              className="block rounded-2xl px-4 py-3 text-sm font-bold text-[var(--text)] hover:bg-[var(--surface-subtle)]"
            >
              {t('nav.questionBank')}
            </Link>
            <Link
              to="/app/quizzes"
              className="block rounded-2xl px-4 py-3 text-sm font-bold text-[var(--text)] hover:bg-[var(--surface-subtle)]"
            >
              {t('nav.quizzes')}
            </Link>
            <Link
              to="/app/mock-exams"
              className="block rounded-2xl px-4 py-3 text-sm font-bold text-[var(--text)] hover:bg-[var(--surface-subtle)]"
            >
              {t('nav.mockExams')}
            </Link>
          </div>
        )}

        {/* Mobile Bottom Tab Bar */}
        <nav
          aria-label={t('shell.mobileNavLabel')}
          className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-full bg-[var(--bezel)] px-2 py-2 text-[var(--text-on-bezel)] shadow-bezel border border-[var(--bezel-border)]"
        >
          <NavLink
            to="/app/dashboard"
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-0.5 rounded-full px-3 py-1 text-[10px] font-bold',
                isActive ? 'text-[var(--ice-halo)]' : 'text-[var(--text-muted-on-bezel)]',
              )
            }
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>{t('nav.mobileHome')}</span>
          </NavLink>

          <NavLink
            to="/app/curriculum"
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-0.5 rounded-full px-3 py-1 text-[10px] font-bold',
                isActive ? 'text-[var(--ice-halo)]' : 'text-[var(--text-muted-on-bezel)]',
              )
            }
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>{t('nav.curriculum')}</span>
          </NavLink>

          <button
            type="button"
            onClick={() =>
              setMobilePracticePath((p) => (p === location.pathname ? null : location.pathname))
            }
            aria-expanded={mobilePracticeOpen}
            className={cn(
              'flex flex-col items-center gap-0.5 rounded-full px-3 py-1 text-[10px] font-bold cursor-pointer',
              isPracticeRoute || mobilePracticeOpen
                ? 'text-[var(--butter-pill)]'
                : 'text-[var(--text-muted-on-bezel)]',
            )}
          >
            <Code2 className="h-4 w-4" aria-hidden="true" />
            <span>{t('nav.practice')}</span>
          </button>

          <NavLink
            to="/app/community"
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-0.5 rounded-full px-3 py-1 text-[10px] font-bold',
                isActive ? 'text-[var(--ice-halo)]' : 'text-[var(--text-muted-on-bezel)]',
              )
            }
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>{t('nav.community')}</span>
          </NavLink>

          <NavLink
            to="/app/profile"
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-0.5 rounded-full px-3 py-1 text-[10px] font-bold',
                isActive ? 'text-[var(--ice-halo)]' : 'text-[var(--text-muted-on-bezel)]',
              )
            }
          >
            <User className="h-4 w-4" aria-hidden="true" />
            <span>{t('nav.mobileMe')}</span>
          </NavLink>
        </nav>
      </div>
    </div>
  );
}
