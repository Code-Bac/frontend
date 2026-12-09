import { useState } from 'react';
import { Award, Flame, Lock, Trophy } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  Card,
  Chip,
  ErrorState,
  Pagination,
  ProgressBar,
  Skeleton,
  Table,
  type TableColumn,
} from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import { formatDate } from '../../../lib/utils/format';
import { BadgeChip } from '../components/StudentStatusChips';
import { studentApi } from '../api/studentApi';
import { studentKeys, useGamificationMeQuery } from '../hooks/useStudentQueries';
import type { PointsTransactionItem } from '../types';

export function AchievementsPage() {
  const { t, i18n } = useTranslation('student');
  const [page, setPage] = useState(1);

  const meQuery = useGamificationMeQuery();
  const badgesQuery = useQuery({
    queryKey: studentKeys.badges(),
    queryFn: studentApi.getBadges,
  });
  const historyQuery = useQuery({
    queryKey: studentKeys.pointsHistory(page),
    queryFn: () => studentApi.getPointsHistory(page, 6),
  });

  if (meQuery.isLoading || badgesQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton variant="card" />
        <Skeleton variant="card" />
      </div>
    );
  }

  if (meQuery.isError || badgesQuery.isError || !meQuery.data) {
    return (
      <ErrorState
        onRetry={() => {
          void meQuery.refetch();
          void badgesQuery.refetch();
        }}
      />
    );
  }

  const me = meQuery.data;
  const badges = badgesQuery.data ?? [];

  const columns: TableColumn<PointsTransactionItem>[] = [
    {
      key: 'reason',
      header: t('achievements.colReason'),
      render: (r) => <span className="font-semibold text-[var(--text)]">{r.reason}</span>,
    },
    {
      key: 'points',
      header: t('achievements.colPoints'),
      render: (r) => (
        <Chip variant="butter" size="sm">
          +{r.points}
        </Chip>
      ),
    },
    {
      key: 'date',
      header: t('achievements.colDate'),
      render: (r) => (
        <span className="text-xs text-[var(--text-muted)]">
          {formatDate(r.createdAt, i18n.language)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
          {t('achievements.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{t('achievements.subtitle')}</p>
      </div>

      {/* Points, Current Badge & Streak Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card padding="lg" variant="bezel" className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-[var(--text-muted-on-bezel)]">
                {t('dashboard.totalPoints')}
              </span>
              <div className="mt-1 flex items-center gap-2.5">
                <span className="text-3xl font-extrabold text-[var(--text-on-bezel)]">
                  {me.totalPoints}
                </span>
                <BadgeChip level={me.currentBadge} />
              </div>
            </div>
            <Trophy className="h-9 w-9 text-[var(--butter-pill)]" aria-hidden="true" />
          </div>

          <ProgressBar
            value={me.progressToNextPercent}
            tone="butter"
            size="md"
            onBezel
            label={
              me.nextBadge
                ? t('dashboard.nextBadge', {
                    points: me.pointsToNext,
                    badge: t(`common.badges.${me.nextBadge}`, me.nextBadge),
                  })
                : t('dashboard.maxBadge')
            }
          />
        </Card>

        <Card padding="lg" className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[var(--text-muted)]">
              {t('dashboard.currentStreak')}
            </span>
            <div className="text-3xl font-extrabold text-[var(--text)]">{me.streak.current}</div>
            <p className="text-sm font-semibold text-[var(--text-secondary)]">
              {t('dashboard.longestStreak', { count: me.streak.longest })}
            </p>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--butter-surface)] text-[var(--butter-ink)]">
            <Flame className="h-7 w-7" aria-hidden="true" />
          </div>
        </Card>
      </div>

      {/* 4 Badges */}
      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-[var(--text)]">
          {t('achievements.badgesTitle')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {badges.map((badge) => (
            <Card
              key={badge.level}
              padding="md"
              className={cn(
                'space-y-3 transition-all',
                !badge.earned && 'opacity-70 bg-[var(--surface-subtle)]',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-2xl',
                    badge.earned
                      ? 'bg-[var(--lavender-surface)] text-[var(--lavender-ink)]'
                      : 'bg-[var(--surface)] text-[var(--text-muted)] border border-[var(--border)]',
                  )}
                >
                  {badge.earned ? (
                    <Award className="h-6 w-6" aria-hidden="true" />
                  ) : (
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  )}
                </div>
                <Chip variant={badge.earned ? 'success' : 'neutral'} size="sm">
                  {badge.earned
                    ? t('achievements.earned')
                    : t('achievements.locked', { pts: badge.thresholdPoints })}
                </Chip>
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[var(--text)]">
                  {t(`common.badgeNames.${badge.level}`, badge.name)}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {t('achievements.thresholdPts', {
                    level: t(`common.badges.${badge.level}`, badge.level),
                    pts: badge.thresholdPoints,
                  })}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Paginated Points History */}
      <Card padding="md" className="space-y-4">
        <h2 className="text-lg font-extrabold text-[var(--text)]">
          {t('achievements.historyTitle')}
        </h2>
        <Table
          caption={t('achievements.historyTitle')}
          columns={columns}
          data={historyQuery.data?.items ?? []}
          loading={historyQuery.isLoading}
          keyExtractor={(r) => r.id}
          emptyTitle={t('achievements.historyEmpty')}
        />
        <Pagination
          page={historyQuery.data?.page ?? 1}
          pageSize={historyQuery.data?.pageSize ?? 6}
          totalCount={historyQuery.data?.totalCount ?? 0}
          onPageChange={setPage}
        />
      </Card>
    </div>
  );
}
