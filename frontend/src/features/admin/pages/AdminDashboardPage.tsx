import { useMemo } from 'react';
import {
  ArrowUpRight,
  BookCopy,
  ClipboardList,
  Database,
  FileWarning,
  GitPullRequest,
  GraduationCap,
  MessageSquareWarning,
  Sparkles,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Card, Chip, ErrorState, Skeleton } from '../../../components/ui';
import { formatDateTime, pickLocalized } from '../../../lib/utils/format';
import { RevisionStatusChip } from '../components/AdminStatusChip';
import { useAdminAuditLogsQuery, useAdminDashboardQuery } from '../hooks/useAdminQueries';
import type { AdminContentType } from '../types';
import { getAuditActionDisplay } from '../utils/auditLabels';

function ContentPipelineSvgChart({
  data,
  onSelectType,
}: {
  data: { type: AdminContentType; published: number; pending: number; changesRequested: number }[];
  onSelectType: (type: AdminContentType) => void;
}) {
  const { t } = useTranslation('admin');
  if (data.length === 0) return null;

  const maxTotal = Math.max(1, ...data.map((d) => d.published + d.pending + d.changesRequested));
  const width = 620;
  const height = 210;
  const barGap = 14;
  const padX = 20;
  const barWidth = Math.floor((width - padX * 2 - barGap * (data.length - 1)) / data.length);
  const chartHeight = 142;
  const baseY = 160;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--brand-teal)]" aria-hidden="true" />
          {t('dashboard.pipelineLegendPublished')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-full bg-[var(--progress-butter)]"
            aria-hidden="true"
          />
          {t('dashboard.pipelineLegendPending')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-full bg-[var(--progress-lavender)]"
            aria-hidden="true"
          />
          {t('dashboard.pipelineLegendChanges')}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label={t('dashboard.pipelineTitle')}
      >
        <title>{t('dashboard.pipelineTitle')}</title>
        <line
          x1={padX}
          y1={baseY}
          x2={width - padX}
          y2={baseY}
          stroke="var(--border)"
          strokeWidth={1}
        />
        {data.map((row, idx) => {
          const x = padX + idx * (barWidth + barGap);
          const pubH = Math.round((row.published / maxTotal) * chartHeight);
          const pendH = Math.round((row.pending / maxTotal) * chartHeight);
          const chgH = Math.round((row.changesRequested / maxTotal) * chartHeight);
          const total = row.published + row.pending + row.changesRequested;
          const shortLabel = t(`contentShort.${row.type}`);
          const fullLabel = t(`contentTypes.${row.type}`);

          return (
            <g
              key={row.type}
              role="button"
              tabIndex={0}
              aria-label={`${fullLabel}: ${total}`}
              onClick={() => onSelectType(row.type)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectType(row.type);
                }
              }}
              className="cursor-pointer transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-[var(--brand-teal)]"
            >
              <title>{`${fullLabel}: ${total}`}</title>
              <rect
                x={x}
                y={baseY - chartHeight}
                width={barWidth}
                height={chartHeight}
                rx={10}
                fill="var(--surface-subtle)"
              />
              {pubH > 0 && (
                <rect
                  x={x}
                  y={baseY - pubH}
                  width={barWidth}
                  height={pubH}
                  rx={8}
                  fill="var(--brand-teal)"
                />
              )}
              {pendH > 0 && (
                <rect
                  x={x}
                  y={baseY - pubH - pendH}
                  width={barWidth}
                  height={pendH}
                  rx={6}
                  fill="var(--progress-butter)"
                />
              )}
              {chgH > 0 && (
                <rect
                  x={x}
                  y={baseY - pubH - pendH - chgH}
                  width={barWidth}
                  height={chgH}
                  rx={6}
                  fill="var(--progress-lavender)"
                />
              )}
              <text
                x={x + barWidth / 2}
                y={baseY - Math.max(pubH + pendH + chgH, 6) - 6}
                textAnchor="middle"
                fontSize={10}
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
                fill="var(--text-muted)"
              >
                {total}
              </text>
              <text
                x={x + barWidth / 2}
                y={baseY + 18}
                textAnchor="middle"
                fontSize={10}
                fontWeight="700"
                fill="var(--text-secondary)"
              >
                {shortLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function DailyActivitySvgChart({
  data,
}: {
  data: {
    date: string;
    label: string;
    labelAr: string;
    activeStudents: number;
    submissions: number;
  }[];
}) {
  const { t, i18n } = useTranslation('admin');
  if (data.length === 0) return null;

  const maxStudents = Math.max(1, ...data.map((d) => d.activeStudents));
  const maxSubs = Math.max(1, ...data.map((d) => d.submissions));
  const width = 560;
  const height = 196;
  const padX = 28;
  const chartHeight = 130;
  const baseY = 152;
  const stepX = (width - padX * 2) / data.length;
  const barW = Math.min(34, Math.floor(stepX * 0.48));

  const linePoints = data
    .map((d, idx) => {
      const cx = padX + idx * stepX + stepX / 2;
      const cy = baseY - (d.submissions / maxSubs) * chartHeight;
      return `${cx},${cy}`;
    })
    .join(' ');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--ice-halo-ink)]" aria-hidden="true" />
          {t('dashboard.analytics.activeStudentsLegend')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--brand-teal)]" aria-hidden="true" />
          {t('dashboard.analytics.submissionsLegend')}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label={t('dashboard.analytics.activityTitle')}
      >
        <title>{t('dashboard.analytics.activityTitle')}</title>
        <line
          x1={padX}
          y1={baseY}
          x2={width - padX}
          y2={baseY}
          stroke="var(--border)"
          strokeWidth={1}
        />
        {data.map((d, idx) => {
          const cx = padX + idx * stepX + stepX / 2;
          const barH = Math.round((d.activeStudents / maxStudents) * (chartHeight * 0.85));
          return (
            <g key={d.date}>
              <title>
                {`${pickLocalized(d.label, d.labelAr, i18n.language)}: ${t('dashboard.analytics.activeStudentsLegend')} ${d.activeStudents} · ${t('dashboard.analytics.submissionsLegend')} ${d.submissions}`}
              </title>
              <rect
                x={cx - barW / 2}
                y={baseY - barH}
                width={barW}
                height={barH}
                rx={8}
                fill="var(--ice-halo-surface)"
                stroke="var(--ice-halo-ink)"
                strokeOpacity={0.35}
              />
              <text
                x={cx}
                y={baseY + 20}
                textAnchor="middle"
                fontSize={11}
                fontWeight="700"
                fill="var(--text-secondary)"
              >
                {pickLocalized(d.label, d.labelAr, i18n.language)}
              </text>
            </g>
          );
        })}
        <polyline
          fill="none"
          stroke="var(--brand-teal)"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          points={linePoints}
        />
        {data.map((d, idx) => {
          const cx = padX + idx * stepX + stepX / 2;
          const cy = baseY - (d.submissions / maxSubs) * chartHeight;
          return (
            <g key={`${d.date}-pt`}>
              <circle
                cx={cx}
                cy={cy}
                r={4}
                fill="var(--surface)"
                stroke="var(--brand-teal)"
                strokeWidth={2.5}
              />
              <text
                x={cx}
                y={cy - 10}
                textAnchor="middle"
                fontSize={10}
                fontWeight="700"
                fill="var(--text-muted)"
              >
                {d.submissions}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function AdminDashboardPage() {
  const { t, i18n } = useTranslation('admin');
  const navigate = useNavigate();
  const dashboardQuery = useAdminDashboardQuery();
  const auditQuery = useAdminAuditLogsQuery({ page: 1, pageSize: 5 });

  const pipelineTotal = useMemo(() => {
    const list = dashboardQuery.data?.pipelineByType ?? [];
    return list.reduce((sum, r) => sum + r.published + r.pending + r.changesRequested, 0);
  }, [dashboardQuery.data?.pipelineByType]);

  if (dashboardQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Skeleton variant="card" />
          <Skeleton variant="card" />
          <Skeleton variant="card" />
          <Skeleton variant="card" />
        </div>
        <Skeleton variant="card" className="h-64" />
      </div>
    );
  }

  if (dashboardQuery.isError || !dashboardQuery.data) {
    return <ErrorState onRetry={() => void dashboardQuery.refetch()} />;
  }

  const d = dashboardQuery.data;

  const kpis = [
    {
      label: t('dashboard.kpis.students'),
      value: d.studentsCount,
      to: '/admin/users?role=Student',
      icon: GraduationCap,
      accent: 'bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]',
    },
    {
      label: t('dashboard.kpis.parents'),
      value: d.parentsCount,
      to: '/admin/users?role=Parent',
      icon: Users,
      accent: 'bg-[var(--butter-surface)] text-[var(--butter-ink)]',
    },
    {
      label: t('dashboard.kpis.pendingRevisions'),
      value: d.pendingRevisionsCount,
      to: '/admin/revisions?status=PendingReview',
      icon: FileWarning,
      accent: 'bg-[var(--lavender-surface)] text-[var(--lavender-ink)]',
    },
    {
      label: t('dashboard.kpis.communityPosts'),
      value: d.communityPostsCount,
      to: '/admin/community',
      icon: MessageSquareWarning,
      accent: 'bg-[var(--surface-teal)] text-[var(--text-on-bezel)]',
    },
  ];

  const quickActions = [
    { label: t('dashboard.actions.newLesson'), to: '/admin/content/lessons/new', icon: BookCopy },
    { label: t('dashboard.actions.revisionsQueue'), to: '/admin/revisions', icon: GitPullRequest },
    { label: t('dashboard.actions.manageUsers'), to: '/admin/users', icon: Users },
    { label: t('dashboard.actions.generateAi'), to: '/admin/ai-questions', icon: Sparkles },
    {
      label: t('dashboard.actions.moderateCommunity'),
      to: '/admin/community',
      icon: MessageSquareWarning,
    },
    { label: t('dashboard.actions.manageSources'), to: '/admin/ai-sources', icon: Database },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
            {t('dashboardTitle')}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('dashboard.subtitle')}</p>
        </div>
        <Chip variant="teal" size="sm">
          {t('shell.workspaceLabel')}
        </Chip>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link key={kpi.label} to={kpi.to} className="group block">
              <Card
                padding="md"
                className="h-full transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:border-[var(--brand-teal)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <span className="text-xs font-extrabold text-[var(--text-muted)]">
                      {kpi.label}
                    </span>
                    <div className="text-3xl font-extrabold text-[var(--text)] font-mono" dir="ltr">
                      {kpi.value}
                    </div>
                  </div>
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ${kpi.accent}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Main Split: SVG Pipeline + Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card padding="lg" className="xl:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold text-[var(--text)]">
                  {t('dashboard.pipelineTitle')}
                </h2>
                {pipelineTotal > 0 && (
                  <Chip variant="neutral" size="sm">
                    {t('dashboard.pipelineTotalBadge', { count: pipelineTotal })}
                  </Chip>
                )}
              </div>
              <p className="text-xs text-[var(--text-muted)]">{t('dashboard.pipelineSubtitle')}</p>
            </div>
            <Link
              to="/admin/content/lessons"
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-teal)] hover:underline"
            >
              <span>{t('nav.content')}</span>
              <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden="true" />
            </Link>
          </div>
          {d.pipelineByType && (
            <ContentPipelineSvgChart
              data={d.pipelineByType}
              onSelectType={(type) => navigate(`/admin/content/${type}`)}
            />
          )}
        </Card>

        <Card padding="lg" className="xl:col-span-4 space-y-4">
          <h2 className="text-lg font-extrabold text-[var(--text)]">
            {t('dashboard.quickActionsTitle')}
          </h2>
          <div className="flex flex-col gap-2">
            {quickActions.map((act) => {
              const Icon = act.icon;
              return (
                <Link
                  key={act.to}
                  to={act.to}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm font-bold text-[var(--text)] hover:border-[var(--brand-teal)] hover:bg-[var(--ice-halo-surface)] transition-colors"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className="h-4 w-4 shrink-0 text-[var(--brand-teal)]"
                      aria-hidden="true"
                    />
                    <span className="truncate">{act.label}</span>
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[var(--text-muted)] rtl:-scale-x-100"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Analytics Row: Daily Activity SVG + Weakest Topics */}
      {Boolean(d.dailyActiveStudents?.length || d.weakestTopics?.length) && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {d.dailyActiveStudents && d.dailyActiveStudents.length > 0 && (
            <Card padding="lg" className="xl:col-span-7 space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-[var(--text)]">
                  {t('dashboard.analytics.activityTitle')}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {t('dashboard.analytics.activitySubtitle')}
                </p>
              </div>
              <DailyActivitySvgChart data={d.dailyActiveStudents} />
            </Card>
          )}

          {d.weakestTopics && d.weakestTopics.length > 0 && (
            <Card padding="lg" className="xl:col-span-5 space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-[var(--text)]">
                  {t('dashboard.analytics.weakTopicsTitle')}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {t('dashboard.analytics.weakTopicsSubtitle')}
                </p>
              </div>
              <div className="space-y-3">
                {d.weakestTopics.map((topic) => {
                  const barTone =
                    topic.avgAccuracy < 60
                      ? 'bg-[var(--danger-ink)]'
                      : topic.avgAccuracy < 70
                        ? 'bg-[var(--progress-butter)]'
                        : 'bg-[var(--brand-teal)]';
                  return (
                    <div
                      key={topic.lessonId}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[var(--text)] truncate">
                            {pickLocalized(topic.title, topic.titleAr, i18n.language)}
                          </div>
                          <div className="text-[11px] tabular-nums text-[var(--text-muted)]">
                            {t('dashboard.analytics.attemptsLabel', { count: topic.attemptsCount })}
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-extrabold tabular-nums text-[var(--text)]">
                          {t('dashboard.analytics.accuracyLabel', { percent: topic.avgAccuracy })}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface)]">
                        <div
                          className={`h-full rounded-full ${barTone}`}
                          style={{ width: `${Math.min(100, Math.max(0, topic.avgAccuracy))}%` }}
                        />
                      </div>
                      <div className="flex justify-end">
                        <Link
                          to={`/admin/content/lessons/${topic.lessonId}`}
                          className="text-[11px] font-bold text-[var(--brand-teal)] hover:underline"
                        >
                          {t('dashboard.analytics.openLesson')}
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Bottom Split: Revisions Attention Queue + Audit Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card padding="lg" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-[var(--text)]">
              {t('dashboard.revisionsQueueTitle')}
            </h2>
            <Link
              to="/admin/revisions"
              className="text-xs font-bold text-[var(--brand-teal)] hover:underline"
            >
              {t('nav.revisions')}
            </Link>
          </div>

          {!d.recentRevisions || d.recentRevisions.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">{t('dashboard.revisionsQueueEmpty')}</p>
          ) : (
            <div className="space-y-2.5">
              {d.recentRevisions.map((item) => (
                <div
                  key={`${item.contentType}-${item.id}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Chip variant="neutral" size="sm">
                        {t(`contentTypes.${item.contentType}`)}
                      </Chip>
                      <RevisionStatusChip status={item.revisionStatus} />
                    </div>
                    <p className="text-sm font-bold text-[var(--text)] truncate">
                      {pickLocalized(item.title, item.titleAr, i18n.language)}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      {pickLocalized(item.parentTitle, item.parentTitleAr, i18n.language)}
                    </p>
                  </div>
                  {item.latestRevisionId && (
                    <Link
                      to={`/admin/revisions/${item.latestRevisionId}`}
                      className="shrink-0 rounded-full bg-[var(--primary)] px-3 py-1.5 text-xs font-bold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
                    >
                      {t('dashboard.reviewAction')}
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card padding="lg" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-[var(--text)]">
              {t('dashboard.recentAuditTitle')}
            </h2>
            <Link
              to="/admin/audit-log"
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-teal)] hover:underline"
            >
              <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('dashboard.viewAllAudit')}</span>
            </Link>
          </div>

          {auditQuery.data?.items.length ? (
            <div className="space-y-2.5">
              {auditQuery.data.items.map((log) => {
                const actionMeta = getAuditActionDisplay(log.action, t);
                const entityDisplay = log.entityTitle
                  ? pickLocalized(log.entityTitle, log.entityTitleAr, i18n.language)
                  : log.entityId;
                return (
                  <div
                    key={log.logId}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-2.5"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Chip variant={actionMeta.variant} size="sm">
                          {actionMeta.label}
                        </Chip>
                        <span className="text-xs font-bold text-[var(--text)] truncate">
                          {entityDisplay}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)]">
                        {log.actorName} · {t(`users.roles.${log.actorRole}`)}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] tabular-nums text-[var(--text-muted)]">
                      {formatDateTime(log.loggedAt, i18n.language)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
