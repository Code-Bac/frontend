import { ArrowRight, Sparkles, Target, TrendingUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Card,
  Chip,
  EmptyState,
  ErrorState,
  ProgressBar,
  Skeleton,
  Table,
  type TableColumn,
} from '../../../components/ui';
import { formatDate } from '../../../lib/utils/format';
import {
  useAllowedGradeScope,
  useProgressOverviewQuery,
  useRecommendationsQuery,
  useWeakTopicsQuery,
} from '../hooks/useStudentQueries';
import type { ProgressOverview } from '../types';

function ScoreHistoryChart({
  items,
  ariaLabel,
}: {
  items: ProgressOverview['assessmentsHistory'];
  ariaLabel: string;
}) {
  const ordered = [...items]
    .sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime())
    .slice(-8);
  if (ordered.length === 0) return null;

  const width = 560;
  const height = 205;
  const padX = 36;
  const padY = 24;
  const bottomPad = 36;
  const plotW = width - padX * 2;
  const plotH = height - padY - bottomPad;

  const points = ordered.map((item, idx) => {
    const pct = item.maxScore > 0 ? Math.round((item.score / item.maxScore) * 100) : 0;
    const x = ordered.length === 1 ? padX + plotW / 2 : padX + (idx / (ordered.length - 1)) * plotW;
    const y = padY + (1 - pct / 100) * plotH;
    const label = item.title.length > 12 ? `${item.title.slice(0, 11)}…` : item.title;
    return { x, y, pct, label, fullTitle: item.title };
  });

  const polyline = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="w-full overflow-x-auto" dir="ltr">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-48 w-full min-w-[340px]"
        role="img"
        aria-label={ariaLabel}
      >
        {[0, 50, 100].map((tick) => {
          const y = padY + (1 - tick / 100) * plotH;
          return (
            <g key={tick}>
              <line
                x1={padX}
                x2={width - padX}
                y1={y}
                y2={y}
                stroke="var(--border)"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <text
                x={4}
                y={y + 4}
                fontSize="10"
                fill="var(--text-muted)"
                fontFamily="var(--font-mono)"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="var(--brand-teal)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
          />
        )}

        {points.map((p, idx) => (
          <g key={idx}>
            <circle
              cx={p.x}
              cy={p.y}
              r="5"
              fill="var(--surface)"
              stroke="var(--brand-teal)"
              strokeWidth="3"
            >
              <title>{`${p.fullTitle}: ${p.pct}%`}</title>
            </circle>
            <text
              x={p.x}
              y={Math.max(12, p.y - 10)}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="var(--text)"
              fontFamily="var(--font-mono)"
            >
              {p.pct}%
            </text>
            <text x={p.x} y={height - 12} textAnchor="middle" fontSize="9" fill="var(--text-muted)">
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function ProgressPage() {
  const { t, i18n } = useTranslation('student');
  const progressQuery = useProgressOverviewQuery();
  const weakQuery = useWeakTopicsQuery();
  const recsQuery = useRecommendationsQuery();
  const gradeScope = useAllowedGradeScope();

  if (progressQuery.isLoading || (gradeScope.gradeTier && gradeScope.isLoading)) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton variant="card" />
        <Skeleton variant="card" />
      </div>
    );
  }

  if (progressQuery.isError || !progressQuery.data) {
    return <ErrorState onRetry={() => void progressQuery.refetch()} />;
  }

  const overview = progressQuery.data;
  const scopedUnits = gradeScope.gradeTier
    ? gradeScope.isReady
      ? overview.units.filter((u) => gradeScope.unitIds.has(u.unitId))
      : []
    : overview.units;
  const scopedStrongTopics = gradeScope.gradeTier
    ? gradeScope.isReady
      ? overview.strongTopics.filter((st) => gradeScope.lessonIds.has(st.lessonId))
      : []
    : overview.strongTopics;
  const rawWeakTopics = weakQuery.data ?? [];
  const weakTopics = gradeScope.gradeTier
    ? gradeScope.isReady
      ? rawWeakTopics.filter((wt) => gradeScope.lessonIds.has(wt.lessonId))
      : []
    : rawWeakTopics;
  const rawRecs = recsQuery.data ?? [];
  const recs = gradeScope.gradeTier
    ? gradeScope.isReady
      ? rawRecs.filter((r) => gradeScope.lessonIds.has(r.lessonId))
      : []
    : rawRecs;

  type HistoryRow = ProgressOverview['assessmentsHistory'][number];
  const columns: TableColumn<HistoryRow>[] = [
    {
      key: 'title',
      header: t('quizzes.title'),
      render: (r) => (
        <Link
          to={
            r.kind === 'mockExam'
              ? `/app/mock-exams/${r.assessmentId}/attempts/${r.id}`
              : `/app/quizzes/${r.assessmentId}/attempts/${r.id}`
          }
          className="font-bold text-[var(--text)] hover:text-[var(--brand-teal)] hover:underline"
        >
          {r.title}
        </Link>
      ),
    },
    {
      key: 'score',
      header: t('result.score'),
      render: (r) => (
        <span className="font-mono text-xs font-bold">
          {r.score}/{r.maxScore}
        </span>
      ),
    },
    {
      key: 'counted',
      header: t('result.countedScore'),
      render: (r) => (
        <Chip variant="ice" size="sm">
          {r.countedScore}/{r.maxScore}
        </Chip>
      ),
    },
    {
      key: 'date',
      header: t('achievements.colDate'),
      render: (r) => (
        <span className="text-xs text-[var(--text-muted)]">
          {formatDate(r.submittedAt, i18n.language)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
          {t('progress.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{t('progress.subtitle')}</p>
      </div>

      {/* Overall & Unit Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card padding="lg" className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-extrabold text-[var(--text)]">
            {t('progress.overallCompletion')}
          </h2>
          <div className="flex items-center gap-5">
            <div className="relative h-24 w-24 shrink-0">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                <circle cx="40" cy="40" r="32" fill="none" stroke="var(--border)" strokeWidth="8" />
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  stroke="var(--brand-teal)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="201"
                  strokeDashoffset={201 - (201 * overview.overallCompletionPercent) / 100}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-lg font-extrabold text-[var(--text)]">
                {overview.overallCompletionPercent}%
              </span>
            </div>

            <div className="space-y-1">
              <div className="text-xl font-extrabold text-[var(--text)]">
                {t('dashboard.ofTotal', {
                  done: overview.completedLessonsCount,
                  total: overview.totalLessonsCount,
                })}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {t('dashboard.totalPoints')}: <strong>{overview.totalPoints}</strong>
              </p>
            </div>
          </div>
        </Card>

        <Card padding="lg" className="lg:col-span-7 space-y-3">
          <h2 className="text-base font-extrabold text-[var(--text)]">
            {t('progress.unitBreakdown')}
          </h2>
          <div className="space-y-3">
            {scopedUnits.map((u) => (
              <ProgressBar
                key={u.unitId}
                variant="segmented"
                label={`${u.unitTitle} (${u.completedLessons}/${u.totalLessons})`}
                value={u.completionPercent}
                segments={Math.max(1, u.totalLessons)}
                showValue
                tone="ice"
              />
            ))}
          </div>
        </Card>
      </div>

      {/* Assessment Score History Chart + Table */}
      <Card padding="md" className="space-y-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-[var(--brand-teal)]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-[var(--text)]">
            {t('progress.scoreHistoryChart')}
          </h2>
        </div>

        {overview.assessmentsHistory.length === 0 ? (
          <EmptyState title={t('progress.noScoresYet')} className="py-6" />
        ) : (
          <>
            <ScoreHistoryChart
              items={overview.assessmentsHistory}
              ariaLabel={t('progress.chartAria')}
            />
            <Table
              caption={t('progress.scoreHistoryTable')}
              columns={columns}
              data={overview.assessmentsHistory}
              keyExtractor={(r) => r.id}
            />
          </>
        )}
      </Card>

      {/* Strong, Weak & Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card padding="md" className="space-y-3">
          <h2 className="text-base font-extrabold text-[var(--text)]">
            {t('progress.strongTopics')}
          </h2>
          {scopedStrongTopics.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">{t('dashboard.newStudentTitle')}</p>
          ) : (
            <div className="space-y-2">
              {scopedStrongTopics.map((st) => (
                <Link
                  key={st.lessonId}
                  to={`/app/lessons/${st.lessonId}`}
                  className="flex items-center justify-between rounded-2xl border border-[var(--success-border)] bg-[var(--success-surface)]/40 p-3"
                >
                  <span className="text-xs font-bold text-[var(--text)] truncate">
                    {st.lessonTitle}
                  </span>
                  <Chip variant="success" size="sm">
                    {st.accuracyPercent}%
                  </Chip>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card padding="md" className="space-y-3">
          <div className="flex items-center gap-1.5">
            <Target className="h-4 w-4 text-[var(--warning-ink)]" aria-hidden="true" />
            <h2 className="text-base font-extrabold text-[var(--text)]">
              {t('progress.weakTopics')}
            </h2>
          </div>
          {weakQuery.isLoading ? (
            <Skeleton variant="card" />
          ) : weakQuery.isError ? (
            <ErrorState onRetry={() => void weakQuery.refetch()} />
          ) : weakTopics.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">{t('dashboard.weakTopicsEmpty')}</p>
          ) : (
            <div className="space-y-2">
              {weakTopics.map((wt) => (
                <Link
                  key={wt.lessonId}
                  to={`/app/lessons/${wt.lessonId}`}
                  className="flex items-center justify-between rounded-2xl border border-[var(--warning-border)] bg-[var(--warning-surface)]/30 p-3"
                >
                  <span className="text-xs font-bold text-[var(--text)] truncate">
                    {wt.lessonTitle}
                  </span>
                  <Chip variant="warning" size="sm">
                    {wt.accuracyPercent}%
                  </Chip>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card padding="md" className="space-y-3">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
            <h2 className="text-base font-extrabold text-[var(--text)]">
              {t('progress.recommendations')}
            </h2>
          </div>
          {recsQuery.isLoading ? (
            <Skeleton variant="card" />
          ) : recsQuery.isError ? (
            <ErrorState onRetry={() => void recsQuery.refetch()} />
          ) : recs.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              {t('dashboard.recommendedEmpty')}
            </p>
          ) : (
            <div className="space-y-2">
              {recs.map((r) => (
                <Link
                  key={r.lessonId}
                  to={`/app/lessons/${r.lessonId}`}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 hover:border-[var(--brand-teal)]"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--text)] truncate">
                      {r.lessonTitle}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">{r.reason}</div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
