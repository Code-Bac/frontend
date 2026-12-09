import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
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
import { GlobalSearchOverlay } from '../../features/student/components/GlobalSearchOverlay';
import { BadgeChip } from '../../features/student/components/StudentStatusChips';
import type { BadgeLevel } from '../../features/student/types';
import { cn } from '../../lib/utils/cn';
import { BrandLogo, ClayAvatar } from '../ui';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';

const PLATINUM_TARGET = 3000;

function deriveBadgeLevel(totalPoints: number): BadgeLevel {
  if (totalPoints >= PLATINUM_TARGET) return 'Platinum';
  if (totalPoints >= 1500) return 'Gold';
  if (totalPoints >= 500) return 'Silver';
  if (totalPoints >= 100) return 'Bronze';
  return 'Starter';
}

export function StudentShell() {
  const { t } = useTranslation('student');
  const { user, streak, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [practiceToggled, setPracticeToggled] = useState(false);
  const [practiceUserOverride, setPracticeUserOverride] = useState<{
    path: string;
    expanded: boolean;
  } | null>(null);
  const [mobilePracticePath, setMobilePracticePath] = useState<string | null>(null);
  const [avatarMenuPath, setAvatarMenuPath] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const isPracticeRoute =
    location.pathname.startsWith('/app/question-bank') ||
    location.pathname.startsWith('/app/quizzes') ||
    location.pathname.startsWith('/app/mock-exams');

  const practiceExpanded =
    practiceUserOverride?.path === location.pathname
      ? practiceUserOverride.expanded
      : isPracticeRoute || practiceToggled;
  const mobilePracticeOpen = mobilePracticePath === location.pathname;
  const avatarMenuOpen = avatarMenuPath === location.pathname;

  const mobilePracticeRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (mobilePracticeRef.current && !mobilePracticeRef.current.contains(e.target as Node)) {
        setMobilePracticePath(null);
      }
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setAvatarMenuPath(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobilePracticePath(null);
        setAvatarMenuPath(null);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        const editable =
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          Boolean(target?.isContentEditable);
        if (!editable) {
          e.preventDefault();
          setSearchOpen(true);
        }
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const closeMenus = () => {
    setMobilePracticePath(null);
    setAvatarMenuPath(null);
  };

  const handleLogout = async () => {
    closeMenus();
    await logout();
    navigate('/login', { replace: true });
  };

  const totalPoints = user?.totalPoints ?? 0;
  const badgeLevel = deriveBadgeLevel(totalPoints);
  const platinumPct = Math.min(100, Math.round((totalPoints / PLATINUM_TARGET) * 100));

  const sidebarNavClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-all',
      isActive
        ? 'bg-[var(--child-of-light)] text-[var(--vantablack)] shadow-sm font-bold'
        : 'text-[var(--text-muted-on-bezel)] hover:bg-white/10 hover:text-[var(--text-on-bezel)]',
    );

  const subNavClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'block rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors',
      isActive
        ? 'bg-[var(--surface-teal)] text-[var(--text-on-bezel)] font-bold'
        : 'text-[var(--text-muted-on-bezel)] hover:bg-white/10 hover:text-[var(--text-on-bezel)]',
    );

  return (
    <div className="relative min-h-dvh bg-[var(--bg)] text-[var(--text)] pb-24 lg:pb-6">
      {/* Subtle Ambient Background Orbs */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="ambient-orb absolute -top-24 -start-24 h-80 w-80 rounded-full bg-[var(--ice-halo)] sm:h-96 sm:w-96" />
        <div className="ambient-orb absolute top-1/2 -end-24 h-72 w-72 rounded-full bg-[var(--lavender-card)] sm:h-80 sm:w-80" />
        <div className="ambient-orb absolute bottom-0 start-1/3 h-64 w-64 rounded-full bg-[var(--butter-pill)] sm:h-72 sm:w-72" />
      </div>

      {/* Style 2 Shell: Floating Dark Bezel Left Rail + Airy Main Workspace */}
      <div className="relative z-10 mx-auto flex min-h-dvh max-w-[1520px] flex-col gap-4 px-3 py-3 sm:px-5 sm:py-4 lg:flex-row lg:gap-5">
        {/* 1. Floating Dark Bezel Sidebar (Desktop lg+) */}
        <aside className="hidden lg:flex lg:flex-col justify-between w-64 shrink-0 rounded-[30px] border border-[var(--bezel-border)] bg-[var(--bezel)] p-4 text-[var(--text-on-bezel)] shadow-bezel sticky top-4 h-[calc(100dvh-2rem)] overflow-y-auto code-scroll">
          <div>
            {/* Brand Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-2 pt-1 pb-4">
              <Link
                to="/app/dashboard"
                className="text-[var(--text-on-bezel)] transition-colors hover:text-[var(--ice-halo)]"
              >
                <BrandLogo size="sm" />
              </Link>
              <span className="rounded-full bg-[var(--surface-teal)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--ice-halo)]">
                {t('shell.brandTag')}
              </span>
            </div>

            {/* Primary Vertical Navigation */}
            <nav aria-label={t('shell.primaryNavLabel')} className="mt-4 space-y-1">
              <NavLink to="/app/dashboard" className={sidebarNavClass}>
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5">
                      <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t('nav.dashboard')}</span>
                    </span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--surface-teal)]" />
                    )}
                  </>
                )}
              </NavLink>

              <NavLink to="/app/curriculum" className={sidebarNavClass}>
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5">
                      <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t('nav.curriculum')}</span>
                    </span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--surface-teal)]" />
                    )}
                  </>
                )}
              </NavLink>

              {/* Practice Accordion Group */}
              <div>
                <button
                  type="button"
                  aria-expanded={practiceExpanded}
                  onClick={() => {
                    const next = !practiceExpanded;
                    setPracticeToggled(next);
                    setPracticeUserOverride({ path: location.pathname, expanded: next });
                  }}
                  className={cn(
                    'flex w-full cursor-pointer items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-all',
                    isPracticeRoute
                      ? 'bg-[var(--child-of-light)] text-[var(--vantablack)] shadow-sm font-bold'
                      : 'text-[var(--text-muted-on-bezel)] hover:bg-white/10 hover:text-[var(--text-on-bezel)]',
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t('nav.practice')}</span>
                  </span>
                  <ChevronDown
                    className={cn(
                      'h-3.5 w-3.5 transition-transform',
                      practiceExpanded && 'rotate-180',
                    )}
                    aria-hidden="true"
                  />
                </button>
                {practiceExpanded && (
                  <div className="mt-1 ms-3 space-y-0.5 border-s border-white/15 ps-2.5">
                    <NavLink to="/app/question-bank" className={subNavClass}>
                      {t('nav.questionBank')}
                    </NavLink>
                    <NavLink to="/app/quizzes" className={subNavClass}>
                      {t('nav.quizzes')}
                    </NavLink>
                    <NavLink to="/app/mock-exams" className={subNavClass}>
                      {t('nav.mockExams')}
                    </NavLink>
                  </div>
                )}
              </div>

              <NavLink to="/app/community" className={sidebarNavClass}>
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5">
                      <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t('nav.community')}</span>
                    </span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--surface-teal)]" />
                    )}
                  </>
                )}
              </NavLink>

              <NavLink to="/app/leaderboard" className={sidebarNavClass}>
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5">
                      <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t('nav.leaderboard')}</span>
                    </span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--surface-teal)]" />
                    )}
                  </>
                )}
              </NavLink>

              <NavLink to="/app/progress" className={sidebarNavClass}>
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5">
                      <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t('nav.progress')}</span>
                    </span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--surface-teal)]" />
                    )}
                  </>
                )}
              </NavLink>

              <NavLink to="/app/achievements" className={sidebarNavClass}>
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-2.5">
                      <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t('nav.badges')}</span>
                    </span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--surface-teal)]" />
                    )}
                  </>
                )}
              </NavLink>
            </nav>

            {/* Embedded Sidebar Gamification Pulse Card */}
            <div className="mt-4 space-y-2.5 rounded-[22px] border border-[var(--bezel-border)] bg-[var(--bezel-editor-bg)] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ice-halo)]">
                  {t('shell.gamificationPulse')}
                </span>
                <BadgeChip level={badgeLevel} />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-lg font-extrabold text-[var(--text-on-bezel)]">
                  {totalPoints.toLocaleString('en-US')}
                </span>
                <span className="font-mono text-[10px] text-[var(--text-muted-on-bezel)]">
                  {t('shell.xpProgress', {
                    current: totalPoints.toLocaleString('en-US'),
                    target: PLATINUM_TARGET.toLocaleString('en-US'),
                  })}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/40">
                <div
                  className="h-full rounded-full bg-[var(--butter-pill)] transition-all duration-700"
                  style={{ width: `${platinumPct}%` }}
                />
              </div>
              <Link
                to="/app/achievements"
                className="inline-flex w-full items-center justify-center gap-1 pt-0.5 text-[11px] font-bold text-[var(--ice-halo)] hover:text-[var(--text-on-bezel)]"
              >
                <span>{t('shell.pointsLogCta')}</span>
                <ArrowRight className="h-3 w-3 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Bottom Pinned Student Profile + Logout */}
          <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
            <Link
              to="/app/profile"
              className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-2.5 text-start transition-colors hover:bg-white/10"
            >
              <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[var(--lavender-surface)] ring-2 ring-white/20">
                <ClayAvatar avatarKey={user?.avatarKey || 'youssef'} className="h-9 w-9" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-bold text-[var(--text-on-bezel)]">
                  {user?.fullName}
                </div>
                <div className="truncate text-[10px] text-[var(--text-muted-on-bezel)]">
                  {t('shell.profileSubtitle')}
                </div>
              </div>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-[var(--text-muted-on-bezel)] transition-colors hover:bg-white/10 hover:text-[var(--text-on-bezel)]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('nav.logout')}</span>
            </button>
          </div>
        </aside>

        {/* 2. Main Workspace Column (Sticky Minimal Light Topbar + Content Outlet) */}
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <header className="sticky top-3 z-30 flex items-center justify-between gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-translucent)] px-3 py-2 shadow-bento backdrop-blur-md sm:gap-3 sm:px-5">
            {/* Mobile Brand + Search Trigger Pill */}
            <div className="flex min-w-0 flex-1 items-center gap-2.5 max-w-lg">
              <Link
                to="/app/dashboard"
                className="shrink-0 text-[var(--text)] hover:text-[var(--brand-teal)] lg:hidden"
              >
                <BrandLogo size="sm" />
              </Link>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={t('nav.search')}
                className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-1.5 text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--brand-teal)] hover:text-[var(--text)] sm:text-sm"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t('shell.searchHint')}</span>
                </span>
                <span className="hidden shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--text-secondary)] sm:inline">
                  Ctrl+K
                </span>
              </button>
            </div>

            {/* Right Controls */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span
                className="inline-flex items-center gap-1 rounded-full border border-[var(--butter-border)] bg-[var(--butter-surface)] px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--butter-ink)]"
                title={t('shell.streak', { count: streak?.current ?? 0 })}
              >
                <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{streak?.current ?? 0}</span>
              </span>

              <span
                className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[var(--border-teal-subtle)] bg-[var(--ice-halo-surface)] px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--ice-halo-ink)]"
                title={t('shell.points', { count: totalPoints })}
              >
                <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{totalPoints.toLocaleString('en-US')}</span>
              </span>

              <div className="hidden md:flex">
                <LanguageToggle variant="surface" />
              </div>
              <ThemeToggle variant="surface" className="px-2 sm:px-3" />

              {/* Mobile / Tablet Quick Account Menu */}
              <div className="relative lg:hidden" ref={avatarRef}>
                <button
                  type="button"
                  aria-expanded={avatarMenuOpen}
                  aria-haspopup="menu"
                  aria-label={user?.fullName || t('nav.profile')}
                  onClick={() =>
                    setAvatarMenuPath((p) => (p === location.pathname ? null : location.pathname))
                  }
                  className="flex cursor-pointer items-center gap-1 rounded-full p-0.5 pe-1.5 hover:bg-[var(--surface-subtle)] transition-colors"
                >
                  <span className="h-8 w-8 overflow-hidden rounded-full bg-[var(--lavender-surface)] ring-2 ring-[var(--border)]">
                    <ClayAvatar avatarKey={user?.avatarKey || 'youssef'} className="h-8 w-8" />
                  </span>
                  <ChevronDown className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
                </button>

                {avatarMenuOpen && (
                  <div
                    role="menu"
                    className="absolute end-0 top-full mt-2 w-52 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--text)] shadow-bezel animate-pop"
                  >
                    <div className="mb-1 border-b border-[var(--border-subtle)] px-3 py-2">
                      <p className="truncate text-xs font-extrabold">{user?.fullName}</p>
                      <p className="truncate text-[11px] text-[var(--text-muted)]">{user?.email}</p>
                    </div>
                    <Link
                      to="/app/progress"
                      role="menuitem"
                      onClick={closeMenus}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold hover:bg-[var(--surface-subtle)]"
                    >
                      <BarChart3 className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
                      <span>{t('nav.progress')}</span>
                    </Link>
                    <Link
                      to="/app/achievements"
                      role="menuitem"
                      onClick={closeMenus}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold hover:bg-[var(--surface-subtle)]"
                    >
                      <Award className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
                      <span>{t('nav.badges')}</span>
                    </Link>
                    <Link
                      to="/app/profile"
                      role="menuitem"
                      onClick={closeMenus}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold hover:bg-[var(--surface-subtle)]"
                    >
                      <User className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
                      <span>{t('nav.profile')}</span>
                    </Link>
                    <div className="my-1 border-t border-[var(--border-subtle)] px-2 py-1 md:hidden">
                      <LanguageToggle variant="surface" className="w-full justify-center" />
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[var(--danger-ink)] hover:bg-[var(--danger-surface)]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>{t('nav.logout')}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobile Practice Wrapper (sheet + bottom dock) */}
      <div ref={mobilePracticeRef} className="lg:hidden">
        {mobilePracticeOpen && (
          <div className="fixed inset-x-4 bottom-20 z-40 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-bezel animate-pop">
            <Link
              to="/app/question-bank"
              onClick={closeMenus}
              className="block rounded-2xl px-4 py-3 text-sm font-bold text-[var(--text)] hover:bg-[var(--surface-subtle)]"
            >
              {t('nav.questionBank')}
            </Link>
            <Link
              to="/app/quizzes"
              onClick={closeMenus}
              className="block rounded-2xl px-4 py-3 text-sm font-bold text-[var(--text)] hover:bg-[var(--surface-subtle)]"
            >
              {t('nav.quizzes')}
            </Link>
            <Link
              to="/app/mock-exams"
              onClick={closeMenus}
              className="block rounded-2xl px-4 py-3 text-sm font-bold text-[var(--text)] hover:bg-[var(--surface-subtle)]"
            >
              {t('nav.mockExams')}
            </Link>
          </div>
        )}

        {/* Mobile Bottom Tab Bar */}
        <nav
          aria-label={t('shell.mobileNavLabel')}
          className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-full border border-[var(--bezel-border)] bg-[var(--bezel)]/95 px-2 py-2 text-[var(--text-on-bezel)] shadow-bezel backdrop-blur-md"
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
              'flex cursor-pointer flex-col items-center gap-0.5 rounded-full px-3 py-1 text-[10px] font-bold',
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

      <GlobalSearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
