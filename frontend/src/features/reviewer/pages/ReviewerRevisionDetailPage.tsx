import { lazy, Suspense, useState } from 'react';
import { ArrowLeft, CheckCircle2, Code2, Eye, Info, MessageSquareWarning } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../../app/providers/ToastProvider';
import {
  Button,
  Card,
  Chip,
  ConfirmModal,
  ErrorState,
  Skeleton,
  Textarea,
} from '../../../components/ui';
import { ApiError } from '../../../lib/api/types';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { formatDateTime } from '../../../lib/utils/format';
import { RevisionStatusChip } from '../../admin/components/AdminStatusChip';
import {
  useApproveRevisionMutation,
  useRequestChangesMutation,
  useReviewerRevisionQuery,
} from '../hooks/useReviewerQueries';

const LazyMarkdownContent = lazy(() =>
  import('../../../components/ui/MarkdownContent').then((m) => ({ default: m.MarkdownContent })),
);

function formatValue(val: unknown): string {
  if (val === undefined || val === null || val === '') return '—';
  if (typeof val === 'string') return val;
  return JSON.stringify(val, null, 2);
}

export function ReviewerRevisionDetailPage() {
  const { revisionId = '' } = useParams<{ revisionId: string }>();
  const { t, i18n } = useTranslation('reviewer');
  const { t: tAdmin } = useTranslation('admin');
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const detailQuery = useReviewerRevisionQuery(revisionId);
  const approveMutation = useApproveRevisionMutation(revisionId);
  const requestChangesMutation = useRequestChangesMutation(revisionId);

  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState<string | undefined>(undefined);
  const [approveOpen, setApproveOpen] = useState(false);
  const [showJson, setShowJson] = useState(false);

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton variant="card" />
        <Skeleton variant="card" className="h-64" />
      </div>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return <ErrorState onRetry={() => void detailQuery.refetch()} />;
  }

  const rev = detailQuery.data;
  const isPending = rev.status === 'PendingReview';
  const markdownValue =
    (rev.contentData as unknown as { content?: string; description?: string }).content ||
    (rev.contentData as unknown as { description?: string }).description ||
    null;

  const handleApprove = async () => {
    try {
      await approveMutation.mutateAsync();
      setApproveOpen(false);
      pushToast({ tone: 'success', title: t('detail.approvedToast') });
      navigate('/reviewer');
    } catch (err) {
      setApproveOpen(false);
      if (err instanceof ApiError && err.code === 'REVISION_NOT_PENDING') {
        void detailQuery.refetch();
      }
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const handleRequestChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setCommentError(t('detail.commentRequired'));
      return;
    }
    setCommentError(undefined);
    try {
      await requestChangesMutation.mutateAsync(comment.trim());
      pushToast({ tone: 'success', title: t('detail.changesRequestedToast') });
      navigate('/reviewer');
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/reviewer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--brand-teal)] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>{t('detail.backToQueue')}</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">{rev.title}</h1>
          <p className="text-xs font-mono text-[var(--text-muted)]">
            {rev.parentTitle} · {rev.createdByName} ·{' '}
            {t('detail.submittedMeta', { date: formatDateTime(rev.createdAt, i18n.language) })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Chip variant="neutral" size="sm">
            {tAdmin(`contentTypes.${rev.contentType}`)}
          </Chip>
          <Chip variant="ice" size="sm">
            {t('detail.revisionChip', { num: rev.revisionNumber })}
          </Chip>
          <Chip variant={rev.isNewContent ? 'lavender' : 'teal'} size="sm">
            {rev.isNewContent ? t('detail.newContentBadge') : t('detail.updateContentBadge')}
          </Chip>
          <RevisionStatusChip status={rev.status} />
        </div>
      </div>

      {/* Read-only invariant notice */}
      <div className="rounded-[24px] border border-[var(--border)] bg-[var(--ice-halo-surface)] px-4 py-3 text-xs sm:text-sm font-semibold text-[var(--ice-halo-ink)] flex items-start gap-2.5">
        <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{t('detail.readOnlyBanner')}</span>
      </div>

      {/* Field-by-field Diff Inspection */}
      <Card padding="lg" className="space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-[var(--text)]">{t('detail.diffTitle')}</h2>
          <p className="text-xs text-[var(--text-muted)]">{t('detail.diffHint')}</p>
        </div>

        <div className="space-y-3">
          {rev.diffFields.map((entry) => (
            <div
              key={entry.field}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-extrabold text-[var(--text)]">
                  {entry.field}
                </span>
                {entry.changed && (
                  <Chip variant="butter" size="sm">
                    {t('detail.changedBadge')}
                  </Chip>
                )}
              </div>

              <div
                className={
                  rev.publishedData ? 'grid grid-cols-1 lg:grid-cols-2 gap-3' : 'grid grid-cols-1'
                }
              >
                {rev.publishedData && (
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 space-y-1">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {t('detail.publishedCol')}
                    </div>
                    <pre className="whitespace-pre-wrap break-words font-mono text-xs text-[var(--text-secondary)]">
                      {formatValue(entry.previousValue)}
                    </pre>
                  </div>
                )}

                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 space-y-1">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--brand-teal)]">
                    {t('detail.proposedCol')}
                  </div>
                  <pre className="whitespace-pre-wrap break-words font-mono text-xs text-[var(--text)]">
                    {formatValue(entry.proposedValue)}
                  </pre>
                </div>
              </div>
            </div>
          ))}
        </div>

        {markdownValue && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('detail.markdownPreview')}</span>
            </div>
            <Suspense fallback={<Skeleton className="h-24 w-full" />}>
              <LazyMarkdownContent content={markdownValue} />
            </Suspense>
          </div>
        )}

        <div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<Code2 className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setShowJson((v) => !v)}
          >
            {t('detail.jsonToggle')}
          </Button>
          {showJson && (
            <pre
              dir="ltr"
              className="mt-2 overflow-x-auto rounded-2xl border border-[var(--bezel-border)] bg-[var(--bezel-console)] p-4 font-mono text-xs text-[var(--ice-halo)]"
            >
              {JSON.stringify(rev.contentData, null, 2)}
            </pre>
          )}
        </div>
      </Card>

      {/* Review Decision Panel */}
      <Card padding="lg" className="space-y-4">
        <h2 className="text-lg font-extrabold text-[var(--text)]">{t('detail.decisionTitle')}</h2>

        {!isPending ? (
          <div className="space-y-2 text-sm text-[var(--text-secondary)]">
            <p className="font-semibold">
              {t('detail.alreadyDecidedNotice', { status: tAdmin(`status.${rev.status}`) })}
            </p>
            {rev.reviewerFeedback && (
              <div className="rounded-2xl border border-[var(--warning-border)] bg-[var(--warning-surface)] px-4 py-3 text-xs font-semibold text-[var(--warning-ink)]">
                {rev.reviewerFeedback}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={(e) => void handleRequestChanges(e)} className="space-y-4">
            <Textarea
              label={t('detail.commentLabel')}
              placeholder={t('detail.commentPlaceholder')}
              rows={3}
              value={comment}
              error={commentError}
              onChange={(e) => {
                setComment(e.target.value);
                if (commentError) setCommentError(undefined);
              }}
            />

            <div className="flex flex-wrap items-center justify-end gap-3">
              <Button
                type="submit"
                variant="secondary"
                disabled={approveMutation.isPending}
                loading={requestChangesMutation.isPending}
                leftIcon={<MessageSquareWarning className="h-4 w-4" aria-hidden="true" />}
              >
                {t('detail.requestChangesBtn')}
              </Button>
              <Button
                type="button"
                disabled={requestChangesMutation.isPending}
                onClick={() => setApproveOpen(true)}
                loading={approveMutation.isPending}
                leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
              >
                {t('detail.approveBtn')}
              </Button>
            </div>
          </form>
        )}
      </Card>

      <ConfirmModal
        open={approveOpen}
        onClose={() => setApproveOpen(false)}
        loading={approveMutation.isPending}
        tone="primary"
        title={t('detail.confirmApproveTitle', { num: rev.revisionNumber })}
        description={t('detail.confirmApproveDesc')}
        confirmLabel={t('detail.approveBtn')}
        onConfirm={() => void handleApprove()}
      />
    </div>
  );
}
