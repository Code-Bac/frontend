import { useState } from 'react';
import { Crown, Table2, Trophy } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../app/providers/ToastProvider';
import {
  Card,
  Chip,
  ClayAvatar,
  ErrorState,
  Skeleton,
  Switch,
  Table,
  Tabs,
  type TableColumn,
} from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { BadgeChip } from '../components/StudentStatusChips';
import { studentApi } from '../api/studentApi';
import { studentKeys, useUpdateProfileMutation } from '../hooks/useStudentQueries';
import type { LeaderboardEntry } from '../types';

export function LeaderboardPage() {
  const { t } = useTranslation('student');
  const { pushToast } = useToast();
  const [board, setBoard] = useState<'allTime' | 'weekly'>('allTime');
  const [viewMode, setViewMode] = useState<'podium' | 'table'>('podium');

  const lbQuery = useQuery({
    queryKey: studentKeys.leaderboard(board),
    queryFn: () => studentApi.getLeaderboard(board),
  });
  const profileMutation = useUpdateProfileMutation();

  if (lbQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton variant="card" />
      </div>
    );
  }

  if (lbQuery.isError || !lbQuery.data) {
    return <ErrorState onRetry={() => void lbQuery.refetch()} />;
  }

  const data = lbQuery.data;

  const podiumSlots = [
    {
      entry: data.entries[1],
      rank: 2,
      heightClass: 'h-20 sm:h-24',
      toneClass:
        'bg-[var(--lavender-surface)] text-[var(--lavender-ink)] border-[var(--lavender-border)]',
    },
    {
      entry: data.entries[0],
      rank: 1,
      heightClass: 'h-28 sm:h-32',
      toneClass:
        'bg-[var(--butter-surface)] text-[var(--butter-ink)] border-[var(--butter-border)]',
    },
    {
      entry: data.entries[2],
      rank: 3,
      heightClass: 'h-16 sm:h-20',
      toneClass:
        'bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)] border-[var(--border-teal-subtle)]',
    },
  ].filter((slot): slot is typeof slot & { entry: NonNullable<(typeof data.entries)[number]> } =>
    Boolean(slot.entry),
  );

  const restRows = data.entries.slice(3);

  const columns: TableColumn<LeaderboardEntry>[] = [
    {
      key: 'rank',
      header: t('leaderboard.colRank'),
      render: (r) => (
        <span dir="ltr" className="font-mono text-sm font-extrabold">
          #{r.rank}
        </span>
      ),
    },
    {
      key: 'student',
      header: t('leaderboard.colStudent'),
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
            <ClayAvatar avatarKey={r.avatarKey || 'youssef'} className="h-8 w-8" />
          </div>
          <span className="font-bold text-[var(--text)]">{r.fullName}</span>
          {r.isCurrentUser && (
            <Chip variant="ice" size="sm">
              {t('leaderboard.youTag')}
            </Chip>
          )}
        </div>
      ),
    },
    {
      key: 'badge',
      header: t('leaderboard.colBadge'),
      render: (r) => <BadgeChip level={r.badgeLevel} />,
    },
    {
      key: 'points',
      header: t('leaderboard.colPoints'),
      render: (r) => (
        <span dir="ltr" className="font-mono font-extrabold">
          {r.totalPoints.toLocaleString('en-US')}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
            {t('leaderboard.title')}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('leaderboard.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {data.optedIn && (
            <div
              role="group"
              aria-label={t('leaderboard.viewModeLabel')}
              className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1 text-xs font-bold"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'podium'}
                onClick={() => setViewMode('podium')}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors',
                  viewMode === 'podium'
                    ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
                )}
              >
                <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('leaderboard.viewPodium')}</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'table'}
                onClick={() => setViewMode('table')}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors',
                  viewMode === 'table'
                    ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
                )}
              >
                <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('leaderboard.viewTable')}</span>
              </button>
            </div>
          )}

          <Tabs
            ariaLabel={t('leaderboard.title')}
            value={board}
            onChange={setBoard}
            items={[
              { value: 'allTime', label: t('leaderboard.allTime') },
              { value: 'weekly', label: t('leaderboard.weekly') },
            ]}
          />
        </div>
      </div>

      {board === 'weekly' && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--ice-halo-surface)] px-4 py-2.5 text-xs font-bold text-[var(--ice-halo-ink)]">
          {t('leaderboard.cairoNote')}
        </div>
      )}

      {!data.optedIn ? (
        <Card padding="lg" className="space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--butter-surface)] text-[var(--butter-ink)]">
              <Trophy className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-extrabold text-[var(--text)]">
                {t('leaderboard.optedOutTitle')}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {t('leaderboard.optedOutDesc')}
              </p>
            </div>
          </div>

          <Switch
            label={t('leaderboard.optInToggle')}
            checked={false}
            loading={profileMutation.isPending}
            onCheckedChange={(checked) =>
              profileMutation.mutate(
                { leaderboardOptIn: checked },
                {
                  onError: (err) => pushToast({ tone: 'danger', title: getApiErrorMessage(err) }),
                },
              )
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Pinned caller row */}
          {data.callerRow && (
            <Card
              padding="md"
              variant="bezel"
              className="flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <Chip variant="butter" size="sm" dir="ltr">
                  #{data.callerRow.rank}
                </Chip>
                <div className="h-9 w-9 overflow-hidden rounded-full bg-[var(--lavender-surface)]">
                  <ClayAvatar
                    avatarKey={data.callerRow.avatarKey || 'youssef'}
                    className="h-9 w-9"
                  />
                </div>
                <div>
                  <div className="text-xs text-[var(--text-muted-on-bezel)]">
                    {t('leaderboard.pinnedLabel')}
                  </div>
                  <div className="text-sm font-extrabold text-[var(--text-on-bezel)]">
                    {data.callerRow.fullName} ({t('leaderboard.youTag')})
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <BadgeChip level={data.callerRow.badgeLevel} />
                <span className="tabular-nums text-base font-extrabold text-[var(--butter-pill)]">
                  {t('common.pts', { count: data.callerRow.totalPoints })}
                </span>
              </div>
            </Card>
          )}

          {viewMode === 'podium' ? (
            <Card padding="lg" className="space-y-4">
              {data.entries.length === 0 ? (
                <p className="py-8 text-center text-sm font-semibold text-[var(--text-muted)]">
                  {t('leaderboard.empty')}
                </p>
              ) : (
                <>
                  {/* Top-3 Visual Podium (#2 — #1 — #3) */}
                  {podiumSlots.length > 0 && (
                    <div className="rounded-3xl bg-[var(--surface-subtle)] px-3 pt-6 pb-4 sm:px-8 sm:pt-7 sm:pb-5">
                      <div
                        className={cn(
                          'mx-auto max-w-2xl items-end gap-2.5 text-center sm:gap-5',
                          podiumSlots.length === 3
                            ? 'grid grid-cols-3'
                            : 'flex justify-center [&>*]:w-36 sm:[&>*]:w-44',
                        )}
                      >
                        {podiumSlots.map(({ entry, rank, heightClass, toneClass }) => (
                          <div key={entry.userId} className="flex min-w-0 flex-col items-center">
                            <div className="relative">
                              {rank === 1 && (
                                <Crown
                                  className="mx-auto mb-1 h-5 w-5 text-[var(--trophy-ink)]"
                                  aria-hidden="true"
                                />
                              )}
                              <div
                                className={cn(
                                  'h-14 w-14 overflow-hidden rounded-full bg-[var(--surface)] p-1 shadow-sm sm:h-16 sm:w-16',
                                  entry.isCurrentUser && 'ring-2 ring-[var(--brand-teal)]',
                                )}
                              >
                                <ClayAvatar
                                  avatarKey={entry.avatarKey || 'youssef'}
                                  className="h-full w-full"
                                />
                              </div>
                            </div>

                            <div className="mt-1.5 flex max-w-full items-center justify-center gap-1">
                              <span
                                className="truncate text-xs font-extrabold text-[var(--text)] sm:text-sm"
                                title={entry.fullName}
                              >
                                {entry.fullName}
                              </span>
                              {entry.isCurrentUser && (
                                <Chip variant="ice" size="sm" className="shrink-0">
                                  {t('leaderboard.youTag')}
                                </Chip>
                              )}
                            </div>

                            <div
                              dir="ltr"
                              className="mt-0.5 font-mono text-xs font-bold text-[var(--text-secondary)]"
                            >
                              {entry.totalPoints.toLocaleString('en-US')}
                            </div>

                            <div className="mt-1 mb-2">
                              <BadgeChip level={entry.badgeLevel} />
                            </div>

                            <div
                              dir="ltr"
                              className={cn(
                                'flex w-full items-center justify-center rounded-t-2xl border font-mono text-sm font-extrabold shadow-inner sm:text-base',
                                heightClass,
                                toneClass,
                              )}
                            >
                              #{rank}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Remaining Rows (#4+) */}
                  {restRows.length > 0 && (
                    <div className="space-y-2">
                      {restRows.map((entry) => (
                        <div
                          key={entry.userId}
                          className={cn(
                            'flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-colors',
                            entry.isCurrentUser
                              ? 'border-[var(--brand-teal)] bg-[var(--ice-halo-surface)]'
                              : 'border-transparent bg-[var(--surface-subtle)]',
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[var(--surface)] p-0.5 shadow-sm">
                              <ClayAvatar
                                avatarKey={entry.avatarKey || 'youssef'}
                                className="h-full w-full"
                              />
                            </span>
                            <div className="flex min-w-0 flex-wrap items-center gap-2">
                              <span className="truncate text-sm font-extrabold text-[var(--text)]">
                                {entry.fullName}
                              </span>
                              {entry.isCurrentUser && (
                                <Chip variant="ice" size="sm">
                                  {t('leaderboard.youTag')}
                                </Chip>
                              )}
                              <BadgeChip level={entry.badgeLevel} />
                            </div>
                          </div>

                          <span
                            dir="ltr"
                            className="shrink-0 font-mono text-xs font-extrabold text-[var(--brand-teal)] sm:text-sm"
                          >
                            #{entry.rank} • {entry.totalPoints.toLocaleString('en-US')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </Card>
          ) : (
            <Card padding="md">
              <Table
                caption={t('leaderboard.title')}
                columns={columns}
                data={data.entries}
                keyExtractor={(r) => r.userId}
              />
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
