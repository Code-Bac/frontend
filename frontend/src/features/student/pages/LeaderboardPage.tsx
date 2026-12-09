import { useState } from 'react';
import { Trophy } from 'lucide-react';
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
import { BadgeChip } from '../components/StudentStatusChips';
import { studentApi } from '../api/studentApi';
import { studentKeys, useUpdateProfileMutation } from '../hooks/useStudentQueries';
import type { LeaderboardEntry } from '../types';

export function LeaderboardPage() {
  const { t } = useTranslation('student');
  const { pushToast } = useToast();
  const [board, setBoard] = useState<'allTime' | 'weekly'>('allTime');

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

  const columns: TableColumn<LeaderboardEntry>[] = [
    {
      key: 'rank',
      header: t('leaderboard.colRank'),
      render: (r) => <span className="font-mono text-sm font-extrabold">#{r.rank}</span>,
    },
    {
      key: 'student',
      header: t('leaderboard.colStudent'),
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
            <ClayAvatar avatarKey={r.avatarKey} className="h-8 w-8" />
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
      render: (r) => <span className="font-mono font-extrabold">{r.totalPoints}</span>,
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
                <Chip variant="butter" size="sm">
                  #{data.callerRow.rank}
                </Chip>
                <div className="h-9 w-9 overflow-hidden rounded-full bg-[var(--lavender-surface)]">
                  <ClayAvatar avatarKey={data.callerRow.avatarKey} className="h-9 w-9" />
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
                <span className="font-mono text-base font-extrabold text-[var(--butter-pill)]">
                  {t('common.pts', { count: data.callerRow.totalPoints })}
                </span>
              </div>
            </Card>
          )}

          <Card padding="md">
            <Table
              caption={t('leaderboard.title')}
              columns={columns}
              data={data.entries}
              keyExtractor={(r) => r.userId}
            />
          </Card>
        </div>
      )}
    </div>
  );
}
