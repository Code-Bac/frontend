import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Info, LogOut, Menu, PanelLeftClose, PanelLeftOpen, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider';
import { cn } from '../../lib/utils/cn';
import { BrandLogo, Chip, ClayAvatar, Drawer, type ChipVariant } from '../ui';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';
import { NotificationsBell } from '../../features/notifications/components/NotificationsBell';

const PORTAL_RAIL_STORAGE_KEY = 'codebac.portalRailCollapsed';

function readInitialRailCollapsed(): boolean {
  try {
    return window.localStorage.getItem(PORTAL_RAIL_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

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
  collapsible?: boolean;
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
  collapsible = true,
}: PortalBezelShellProps) {
  const { t } = useTranslation('common');
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileRailPath, setMobileRailPath] = useState<string | null>(null);
  const [avatarMenuPath, setAvatarMenuPath] = useState<string | null>(null);
  const [railCollapsed, setRailCollapsed] = useState<boolean>(() =>
    collapsible ? readInitialRailCollapsed() : false,
  );
  const avatarRef = useRef<HTMLDivElement>(null);

  const mobileRailOpen = mobileRailPath === location.pathname;
  const avatarMenuOpen = avatarMenuPath === location.pathname;
  const effectiveCollapsed = collapsible && railCollapsed;

  const toggleRail = () => {
    setRailCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(PORTAL_RAIL_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors in private/restricted contexts
      }
      return next;
    });
  };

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

  const activeNavItem = navItems.find((item) => {
    if (item.matchPrefix && location.pathname.startsWith(item.matchPrefix)) return true;
    if (item.end) return location.pathname === item.to;
    return location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
  });

  const renderRailLinks = (collapsed = false) => (
    <div className={cn('flex flex-col gap-1.5', collapsed && 'items-center')}>
      {navItems.map((item) => {
        const Icon = item.icon;
        const isPrefixMatch = Boolean(
          item.matchPrefix && location.pathname.startsWith(item.matchPrefix),
        );
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            title={collapsed ? item.label : undefined}
            aria-label={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              cn(
                'flex items-center rounded-2xl text-sm font-bold transition-colors',
                collapsed ? 'h-11 w-11 justify-center p-0' : 'gap-3 px-3.5 py-2.5',
                isActive || isPrefixMatch
                  ? 'bg-[var(--surface-teal)] text-[var(--text-on-bezel)]'
                  : 'text-[var(--text-muted-on-bezel)] hover:bg-white/10 hover:text-[var(--text-on-bezel)]',
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        );
      })}
    </div>
  );

  const railToggleLabel = effectiveCollapsed ? t('sidebar.expand') : t('sidebar.collapse');
  const footerTooltip = typeof railFooter === 'string' ? railFooter : workspaceLabel;

  return (
    <div className="min-h-dvh flex bg-[var(--bg)] text-[var(--text)] p-2 sm:p-3 gap-3 print:block print:p-0">
      {/* Desktop Dark Bezel Side Rail */}
      <aside
        id="portal-sidebar"
        aria-label={navLabel}
        data-collapsed={effectiveCollapsed ? 'true' : 'false'}
        className={cn(
          'hidden lg:flex print:hidden shrink-0 flex-col justify-between rounded-[28px] bg-[var(--bezel)] text-[var(--text-on-bezel)] shadow-bezel border border-[var(--bezel-border)] sticky top-3 h-[calc(100dvh-1.5rem)] transition-[width] duration-200 ease-out motion-reduce:transition-none overflow-hidden',
          effectiveCollapsed ? 'w-[70px] items-center px-2.5 py-5' : 'w-64 p-5',
        )}
      >
        <div className={cn('space-y-6', effectiveCollapsed && 'w-full flex flex-col items-center')}>
          <div
            className={cn(
              'flex items-center gap-2',
              effectiveCollapsed ? 'justify-center' : 'justify-between px-1',
            )}
          >
            <Link
              to={homeTo}
              title={effectiveCollapsed ? `${workspaceLabel} · ${roleLabel}` : undefined}
              className="text-[var(--text-on-bezel)] hover:text-[var(--ice-halo)] transition-colors"
            >
              <BrandLogo size={effectiveCollapsed ? 'sm' : 'md'} collapsed={effectiveCollapsed} />
            </Link>
            {!effectiveCollapsed && (
              <Chip variant={roleChipVariant} size="sm">
                {roleLabel}
              </Chip>
            )}
          </div>

          {renderRailLinks(effectiveCollapsed)}
        </div>

        {effectiveCollapsed ? (
          <div
            role="note"
            title={footerTooltip}
            aria-label={footerTooltip}
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5 border border-[var(--bezel-border)] text-[var(--text-muted-on-bezel)]"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
          </div>
        ) : (
          <div className="flex items-start gap-2 rounded-2xl bg-white/5 border border-[var(--bezel-border)] p-3 text-xs leading-relaxed text-[var(--text-muted-on-bezel)]">
            <Info
              className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[var(--ice-halo)]"
              aria-hidden="true"
            />
            <span>{railFooter ?? workspaceLabel}</span>
          </div>
        )}
      </aside>

      {/* Mobile Collapsible Rail Drawer */}
      <Drawer open={mobileRailOpen} onClose={() => setMobileRailPath(null)} title={workspaceLabel}>
        <div className="rounded-[24px] bg-[var(--bezel)] p-4 text-[var(--text-on-bezel)]">
          <div className="mb-4 flex items-center justify-between gap-2 px-1">
            <BrandLogo size="md" />
            <Chip variant={roleChipVariant} size="sm">
              {roleLabel}
            </Chip>
          </div>
          {renderRailLinks(false)}
        </div>
      </Drawer>

      {/* Main Content Frame */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex print:hidden items-center justify-between gap-3 rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 shadow-bento mb-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileRailPath(location.pathname)}
              aria-label={openMenuLabel}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            {collapsible && (
              <button
                type="button"
                onClick={toggleRail}
                aria-controls="portal-sidebar"
                aria-expanded={!effectiveCollapsed}
                aria-label={railToggleLabel}
                title={railToggleLabel}
                className="hidden lg:inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--brand-teal)] hover:text-[var(--text)]"
              >
                {effectiveCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                )}
              </button>
            )}
            <div className="flex items-center gap-1.5 min-w-0 text-xs">
              <span className="font-bold text-[var(--text-muted)] truncate">{workspaceLabel}</span>
              {activeNavItem && (
                <>
                  <span className="text-[var(--text-muted)]/60" aria-hidden="true">
                    /
                  </span>
                  <span className="font-extrabold text-[var(--text)] truncate">
                    {activeNavItem.label}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <NotificationsBell />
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
