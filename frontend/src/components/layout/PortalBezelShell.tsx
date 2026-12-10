import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, LogOut, Menu, User } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider';
import { cn } from '../../lib/utils/cn';
import { BrandLogo, Chip, ClayAvatar, Drawer, type ChipVariant } from '../ui';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';

export interface PortalNavItem {
  to: string;
  end?: boolean;
  label: string;
  icon: typeof User;
  matchPrefix?: string;
}

export interface PortalBezelShellProps {
  homeTo: string;
  profileTo: string;
  roleLabel: string;
  roleChipVariant?: ChipVariant;
  workspaceLabel: string;
  navLabel: string;
  openMenuLabel: string;
  profileLabel: string;
  logoutLabel: string;
  defaultAvatarKey?: string;
  navItems: PortalNavItem[];
  railFooter?: ReactNode;
}

export function PortalBezelShell({
  homeTo,
  profileTo,
  roleLabel,
  roleChipVariant = 'teal',
  workspaceLabel,
  navLabel,
  openMenuLabel,
  profileLabel,
  logoutLabel,
  defaultAvatarKey = 'kamal',
  navItems,
  railFooter,
}: PortalBezelShellProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileRailPath, setMobileRailPath] = useState<string | null>(null);
  const [avatarMenuPath, setAvatarMenuPath] = useState<string | null>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  const mobileRailOpen = mobileRailPath === location.pathname;
  const avatarMenuOpen = avatarMenuPath === location.pathname;

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setAvatarMenuPath(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAvatarMenuPath(null);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const renderRailLinks = () => (
    <div className="flex flex-col gap-1.5">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isPrefixMatch = item.matchPrefix && location.pathname.startsWith(item.matchPrefix);
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition-colors',
                isActive || isPrefixMatch
                  ? 'bg-[var(--surface-teal)] text-[var(--text-on-bezel)]'
                  : 'text-[var(--text-muted-on-bezel)] hover:bg-white/10 hover:text-[var(--text-on-bezel)]',
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-dvh flex bg-[var(--bg)] text-[var(--text)] p-2 sm:p-3 gap-3">
      {/* Desktop Dark Bezel Side Rail */}
      <aside
        aria-label={navLabel}
        className="hidden lg:flex w-64 shrink-0 flex-col justify-between rounded-[28px] bg-[var(--bezel)] p-5 text-[var(--text-on-bezel)] shadow-bezel border border-[var(--bezel-border)] sticky top-3 h-[calc(100dvh-1.5rem)]"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-2 px-1">
            <Link
              to={homeTo}
              className="text-[var(--text-on-bezel)] hover:text-[var(--ice-halo)] transition-colors"
            >
              <BrandLogo size="md" />
            </Link>
            <Chip variant={roleChipVariant} size="sm">
              {roleLabel}
            </Chip>
          </div>

          {renderRailLinks()}
        </div>

        <div className="rounded-2xl bg-white/5 border border-[var(--bezel-border)] p-3 text-xs text-[var(--text-muted-on-bezel)]">
          {railFooter ?? workspaceLabel}
        </div>
      </aside>

      {/* Mobile Collapsible Rail Drawer */}
      <Drawer open={mobileRailOpen} onClose={() => setMobileRailPath(null)} title={workspaceLabel}>
        <div className="rounded-[24px] bg-[var(--bezel)] p-4 text-[var(--text-on-bezel)]">
          <div className="mb-4 px-1">
            <BrandLogo size="md" />
          </div>
          {renderRailLinks()}
        </div>
      </Drawer>

      {/* Main Content Frame */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between gap-3 rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 shadow-bento mb-5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileRailPath(location.pathname)}
              aria-label={openMenuLabel}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] truncate">
              {workspaceLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle variant="surface" />
            <ThemeToggle variant="surface" />

            <div className="relative" ref={avatarRef}>
              <button
                type="button"
                aria-expanded={avatarMenuOpen}
                aria-haspopup="menu"
                onClick={() =>
                  setAvatarMenuPath((p) => (p === location.pathname ? null : location.pathname))
                }
                className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] p-1 pe-2.5 hover:border-[var(--brand-teal)] transition-colors cursor-pointer"
              >
                <span className="h-7 w-7 overflow-hidden rounded-full bg-[var(--ice-halo-surface)]">
                  <ClayAvatar avatarKey={user?.avatarKey || defaultAvatarKey} className="h-7 w-7" />
                </span>
                <span className="hidden sm:inline text-xs font-bold truncate max-w-28">
                  {user?.fullName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
              </button>

              {avatarMenuOpen && (
                <div
                  role="menu"
                  className="absolute end-0 top-full mt-2 w-48 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-bezel z-50 animate-pop"
                >
                  <Link
                    to={profileTo}
                    role="menuitem"
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                  >
                    <User className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
                    <span>{profileLabel}</span>
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[var(--danger-ink)] hover:bg-[var(--danger-surface)] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{logoutLabel}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 min-w-0 px-1 sm:px-2 pb-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
