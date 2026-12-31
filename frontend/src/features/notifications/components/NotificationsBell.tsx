import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  CheckCheck,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { getSafeInternalPath } from '../../../lib/security/urls';
import { cn } from '../../../lib/utils/cn';
import { formatDateTime, pickLocalized } from '../../../lib/utils/format';
import { Button, Chip, Skeleton } from '../../../components/ui';
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from '../hooks/useNotificationsQueries';
import type { NotificationCategory, NotificationItem } from '../types';

const CATEGORY_META: Record<NotificationCategory, { icon: typeof Bell; accent: string }> = {
  curriculum: {
    icon: BookOpen,
    accent: 'bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]',
  },
  assessment: {
    icon: ClipboardCheck,
    accent: 'bg-[var(--lavender-surface)] text-[var(--lavender-ink)]',
  },
  community: {
    icon: MessageSquare,
    accent: 'bg-[var(--surface-teal)] text-[var(--text-on-bezel)]',
  },
  review: {
    icon: FileCheck2,
    accent: 'bg-[var(--butter-surface)] text-[var(--butter-ink)]',
  },
  parent: {
    icon: GraduationCap,
    accent: 'bg-[var(--butter-surface)] text-[var(--butter-ink)]',
  },
  system: {
    icon: Sparkles,
    accent: 'bg-[var(--surface-subtle)] text-[var(--brand-teal)]',
  },
};

export interface NotificationsBellProps {
  className?: string;
}

export function NotificationsBell({ className }: NotificationsBellProps) {
  const { t, i18n } = useTranslation('common');
  const navigate = useNavigate();
  const location = useLocation();
  const portalPrefix = location.pathname.startsWith('/admin')
    ? '/admin'
    : location.pathname.startsWith('/reviewer')
      ? '/reviewer'
      : location.pathname.startsWith('/parent')
        ? '/parent'
        : '/app';
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const containerRef = useRef<HTMLDivElement>(null);

  const notificationsQuery = useNotificationsQuery(filter === 'unread');
  const markReadMutation = useMarkNotificationReadMutation();
  const markAllMutation = useMarkAllNotificationsReadMutation();

  const items = notificationsQuery.data?.items ?? [];
  const unreadCount = notificationsQuery.data?.unreadCount ?? 0;

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleItemClick = (item: NotificationItem) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id);
    }
    setOpen(false);
    const safeActionUrl = getSafeInternalPath(item.actionUrl);
    if (safeActionUrl) {
      navigate(safeActionUrl);
    }
  };

  const badgeLabel =
    unreadCount > 0
      ? `${t('notifications.buttonLabel')} (${t('notifications.unreadBadge', { count: unreadCount })})`
      : t('notifications.buttonLabel');

  return (
    <div className={cn('relative', className)} ref={containerRef}>
      <button
        type="button"
        aria-label={badgeLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((prev) => !prev)}
        className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] transition-colors hover:border-[var(--brand-teal)]"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            dir="ltr"
            className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--brand-teal)] px-1 font-mono text-[10px] font-extrabold text-[var(--text-on-bezel)] shadow-sm"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t('notifications.title')}
          className="absolute end-0 top-full mt-2 w-[min(calc(100vw-2rem),22rem)] rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-3 text-[var(--text)] shadow-bezel z-50 animate-pop space-y-3"
        >
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-sm font-extrabold text-[var(--text)] truncate">
                {t('notifications.title')}
              </h2>
              {unreadCount > 0 && (
                <Chip variant="teal" size="sm">
                  {t('notifications.unreadCount', { count: unreadCount })}
                </Chip>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                disabled={markAllMutation.isPending}
                onClick={() => markAllMutation.mutate()}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold text-[var(--brand-teal)] hover:bg-[var(--surface-subtle)] disabled:opacity-50"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('notifications.markAllRead')}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 px-1">
            {(['all', 'unread'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={filter === tab}
                onClick={() => setFilter(tab)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer',
                  filter === tab
                    ? 'bg-[var(--bezel)] text-[var(--text-on-bezel)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
                )}
              >
                {t(tab === 'all' ? 'notifications.filterAll' : 'notifications.filterUnread')}
              </button>
            ))}
          </div>

          <div className="max-h-80 overflow-y-auto space-y-1.5 pe-0.5">
            {notificationsQuery.isLoading ? (
              <div className="space-y-2 p-1">
                <Skeleton className="h-14 w-full rounded-2xl" />
                <Skeleton className="h-14 w-full rounded-2xl" />
              </div>
            ) : notificationsQuery.isError ? (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 text-center space-y-2">
                <p className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t('somethingWentWrong')}
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => void notificationsQuery.refetch()}
                >
                  {t('retry')}
                </Button>
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 text-center text-xs font-semibold text-[var(--text-muted)]">
                {t(filter === 'unread' ? 'notifications.emptyUnread' : 'notifications.emptyAll')}
              </div>
            ) : (
              items.map((item) => {
                const meta = CATEGORY_META[item.category] ?? CATEGORY_META.system;
                const Icon = meta.icon;
                const title = pickLocalized(item.title, item.titleAr, i18n.language);
                const body = pickLocalized(item.body, item.bodyAr, i18n.language);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className={cn(
                      'flex w-full cursor-pointer items-start gap-2.5 rounded-2xl border p-2.5 text-start transition-colors',
                      item.isRead
                        ? 'border-transparent bg-[var(--surface-subtle)]/60 hover:border-[var(--border)]'
                        : 'border-[var(--border-teal-subtle)] bg-[var(--ice-halo-surface)]/55 hover:border-[var(--brand-teal)]',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                        meta.accent,
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-extrabold text-[var(--text)] leading-snug">
                          {title}
                        </span>
                        {!item.isRead && (
                          <span
                            aria-hidden="true"
                            className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--brand-teal)]"
                          />
                        )}
                      </div>
                      <p className="text-[11px] leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                        {body}
                      </p>
                      <div className="text-[10px] tabular-nums text-[var(--text-muted)]">
                        {formatDateTime(item.createdAt, i18n.language)}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-2 text-center">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate(`${portalPrefix}/notifications`);
              }}
              className="cursor-pointer text-xs font-extrabold text-[var(--brand-teal)] hover:underline"
            >
              {t('notifications.viewAll')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
