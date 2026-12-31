import { useState } from 'react';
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
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
} from '../../../components/ui';
import { getSafeInternalPath } from '../../../lib/security/urls';
import { cn } from '../../../lib/utils/cn';
import { formatDateTime, pickLocalized } from '../../../lib/utils/format';
import { notificationsApi } from '../api/notificationsApi';
import {
  notificationKeys,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from '../hooks/useNotificationsQueries';
import type { NotificationCategory, NotificationItem } from '../types';

const PAGE_SIZE = 10;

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
    accent: 'bg-[var(--surface-subtle)] text-[var(--text-secondary)]',
  },
};

const CATEGORIES: NotificationCategory[] = [
  'curriculum',
  'assessment',
  'community',
  'review',
  'parent',
  'system',
];

export function NotificationsPage() {
  const { t, i18n } = useTranslation('common');
  const navigate = useNavigate();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [category, setCategory] = useState<'all' | NotificationCategory>('all');
  const [page, setPage] = useState(1);

  const unreadOnly = filter === 'unread';
  const activeCategory = category === 'all' ? undefined : category;
  const listQuery = useQuery({
    queryKey: [
      ...notificationKeys.all,
      'page',
      { unreadOnly, category: activeCategory ?? 'all', page },
    ],
    queryFn: () =>
      notificationsApi.getNotifications({
        unreadOnly,
        category: activeCategory,
        page,
        pageSize: PAGE_SIZE,
      }),
    placeholderData: keepPreviousData,
  });

  const markRead = useMarkNotificationReadMutation();
  const markAllRead = useMarkAllNotificationsReadMutation();

  const items = listQuery.data?.items ?? [];
  const unreadCount = listQuery.data?.unreadCount ?? 0;

  const handleItemClick = (item: NotificationItem) => {
    if (!item.isRead) {
      markRead.mutate(item.id);
    }
    const safeActionUrl = getSafeInternalPath(item.actionUrl);
    if (safeActionUrl) {
      navigate(safeActionUrl);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]">
              <Bell className="h-5 w-5" aria-hidden="true" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
              {t('notifications.pageTitle')}
            </h1>
            {unreadCount > 0 && (
              <Chip variant="butter" size="sm" className="tabular-nums">
                {t('notifications.unreadCount', { count: unreadCount })}
              </Chip>
            )}
          </div>
          <p className="text-sm text-[var(--text-secondary)]">{t('notifications.pageSubtitle')}</p>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="secondary"
            size="sm"
            loading={markAllRead.isPending}
            leftIcon={<CheckCheck className="h-4 w-4" aria-hidden="true" />}
            onClick={() => markAllRead.mutate()}
          >
            {t('notifications.markAllRead')}
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card padding="md" className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'unread'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              aria-pressed={filter === tab}
              onClick={() => {
                setFilter(tab);
                setPage(1);
              }}
              className={cn(
                'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors',
                filter === tab
                  ? 'bg-[var(--bezel)] text-[var(--text-on-bezel)]'
                  : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
              )}
            >
              {t(tab === 'all' ? 'notifications.filterAll' : 'notifications.filterUnread')}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-3">
          <button
            type="button"
            aria-pressed={category === 'all'}
            onClick={() => {
              setCategory('all');
              setPage(1);
            }}
            className={cn(
              'cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-colors',
              category === 'all'
                ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
            )}
          >
            {t('notifications.allCategories')}
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={cn(
                'cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-colors',
                category === cat
                  ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                  : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
              )}
            >
              {t(`notifications.categories.${cat}`)}
            </button>
          ))}
        </div>
      </Card>

      {listQuery.isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      ) : listQuery.isError ? (
        <ErrorState onRetry={() => void listQuery.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" aria-hidden="true" />}
          title={t(filter === 'unread' ? 'notifications.emptyUnread' : 'notifications.emptyAll')}
        />
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => {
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
                  'flex w-full cursor-pointer items-start gap-3.5 rounded-[24px] border p-4 text-start shadow-bento transition-all hover:border-[var(--brand-teal)]',
                  item.isRead
                    ? 'border-[var(--border-subtle)] bg-[var(--surface)]'
                    : 'border-[var(--border-teal-subtle)] bg-[var(--ice-halo-surface)]/55',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl',
                    meta.accent,
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-extrabold text-[var(--text)]">{title}</span>
                      {!item.isRead && (
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 shrink-0 rounded-full bg-[var(--brand-teal)]"
                        />
                      )}
                    </div>
                    <Chip variant="neutral" size="sm">
                      {t(`notifications.categories.${item.category}`)}
                    </Chip>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                    {body}
                  </p>
                  <div className="text-[11px] tabular-nums text-[var(--text-muted)]">
                    {formatDateTime(item.createdAt, i18n.language)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {listQuery.data && listQuery.data.totalCount > PAGE_SIZE && (
        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          totalCount={listQuery.data.totalCount}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
