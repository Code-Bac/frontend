import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Code2,
  History,
  Info,
  MessageSquareWarning,
  Plus,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../../app/providers/ToastProvider';
import {
  Button,
  Card,
  Checkbox,
  Chip,
  ConfirmModal,
  ErrorState,
  Skeleton,
  Textarea,
} from '../../../components/ui';
import { buttonClasses } from '../../../components/ui/buttonStyles';
import { ApiError } from '../../../lib/api/types';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { useUnsavedChangesGuard } from '../../../hooks/useUnsavedChangesGuard';
import { cn } from '../../../lib/utils/cn';
import { formatDateTime, pickLocalized } from '../../../lib/utils/format';
import { RevisionStatusChip } from '../../admin/components/AdminStatusChip';
import { RevisionDiffValue } from '../components/RevisionDiffValue';
import { StudentContentPreview } from '../components/StudentContentPreview';
import {
  useApproveRevisionMutation,
  useRequestChangesMutation,
  useReviewerRevisionQuery,
} from '../hooks/useReviewerQueries';
import type { ReviewerRevisionDetail } from '../types';

const QUICK_REASON_KEYS = ['syllabus', 'arabicTone', 'codeTests', 'explanation'] as const;

function RevisionDetailInner({
  rev,
  onRefetch,
}: {
  rev: ReviewerRevisionDetail;
  onRefetch: () => void;
}) {
  const { t, i18n } = useTranslation('reviewer');
  const { t: tAdmin } = useTranslation('admin');
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const approveMutation = useApproveRevisionMutation(rev.revisionId);
  const requestChangesMutation = useRequestChangesMutation(rev.revisionId);

  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState<string | undefined>(undefined);
  const [approveOpen, setApproveOpen] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const [changedOnly, setChangedOnly] = useState(false);
  const [openNextAfterDecision, setOpenNextAfterDecision] = useState(false);
  const commentRef = useRef<HTMLTextAreaElement>(null);

  const { changedCount, visibleDiffFields } = useMemo(() => {
    const changed = rev.diffFields.filter((entry) => entry.changed).length;
    const visible =
      changedOnly && rev.publishedData
        ? rev.diffFields.filter((entry) => entry.changed)
        : rev.diffFields;
    return { changedCount: changed, visibleDiffFields: visible };
  }, [rev, changedOnly]);

  const isPending = rev.status === 'PendingReview';
  const guard = useUnsavedChangesGuard(
    isPending &&
      Boolean(comment.trim()) &&
      !approveMutation.isPending &&
      !requestChangesMutation.isPending,
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        approveOpen ||
        guard.isBlocked ||
        Boolean(document.querySelector('[role="dialog"]'))
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key === 'a' && isPending) {
        e.preventDefault();
        setApproveOpen(true);
      } else if (key === 'r' && isPending) {
        e.preventDefault();
        commentRef.current?.focus();
      } else if (key === 'j' && rev.nextPendingRevisionId) {
        e.preventDefault();
        navigate(`/reviewer/revisions/${rev.nextPendingRevisionId}`);
      } else if (key === 'k') {
        e.preventDefault();
        navigate('/reviewer');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [approveOpen, guard.isBlocked, isPending, navigate, rev.nextPendingRevisionId]);

  const navigateAfterDecision = (serverNextId?: string | null) => {
    const targetNext = serverNextId !== undefined ? serverNextId : rev.nextPendingRevisionId;
    if (openNextAfterDecision && targetNext) {
      navigate(`/reviewer/revisions/${targetNext}`);
    } else {
      navigate('/reviewer');
    }
  };

  const handleAppendQuickReason = (reasonKey: (typeof QUICK_REASON_KEYS)[number]) => {
    const template = t(`detail.quickReasonTemplates.${reasonKey}`);
    setComment((prev) => {
      const trimmed = prev.trim();
      if (trimmed.includes(template)) return prev;
      return trimmed ? `${trimmed}\n${template}` : template;
    });
    if (commentError) setCommentError(undefined);
  };

  const handleApprove = async () => {
    try {
      const res = await approveMutation.mutateAsync();
      guard.allowNextNavigation();
      setApproveOpen(false);
      pushToast({ tone: 'success', title: t('detail.approvedToast') });
      navigateAfterDecision(res.nextPendingRevisionId);
    } catch (err) {
      setApproveOpen(false);
      if (err instanceof ApiError && err.code === 'REVISION_NOT_PENDING') {
        onRefetch();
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
      const res = await requestChangesMutation.mutateAsync(comment.trim());
      guard.allowNextNavigation();
      pushToast({ tone: 'success', title: t('detail.changesRequestedToast') });
      navigateAfterDecision(res.nextPendingRevisionId);
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const feedbackText = rev.reviewerFeedback
    ? pickLocalized(rev.reviewerFeedback, rev.reviewerFeedbackAr ?? undefined, i18n.language)
    : null;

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
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
            {pickLocalized(rev.title, rev.titleAr, i18n.language)}
          </h1>
          <p className="text-xs tabular-nums text-[var(--text-muted)]">
            {pickLocalized(rev.parentTitle, rev.parentTitleAr, i18n.language)} · {rev.createdByName}{' '}
            ·{' '}
            <span>
              {t('detail.submittedMeta', { date: formatDateTime(rev.createdAt, i18n.language) })}
            </span>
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
          {rev.nextPendingRevisionId && (
            <Link
              to={`/reviewer/revisions/${rev.nextPendingRevisionId}`}
              className={buttonClasses({ variant: 'outline', size: 'sm' })}
            >
              <span>{t('detail.nextPendingLink')}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Read-only invariant notice */}
      <div className="rounded-[24px] border border-[var(--border)] bg-[var(--ice-halo-surface)] px-4 py-3 text-xs sm:text-sm font-semibold text-[var(--ice-halo-ink)] flex items-start gap-2.5">
        <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{t('detail.readOnlyBanner')}</span>
      </div>

      {/* Field-by-field Diff Inspection */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-[var(--text)]">{t('detail.diffTitle')}</h2>
              {rev.publishedData && (
                <Chip variant={changedCount > 0 ? 'butter' : 'neutral'} size="sm">
                  {t('detail.changedCountBadge', { count: changedCount })}
                </Chip>
              )}
            </div>
            <p className="text-xs text-[var(--text-muted)]">{t('detail.diffHint')}</p>
          </div>

          {rev.publishedData && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-pressed={!changedOnly}
                onClick={() => setChangedOnly(false)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer',
                  !changedOnly
                    ? 'bg-[var(--bezel)] text-[var(--text-on-bezel)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
                )}
              >
                {t('detail.showAllFields', { count: rev.diffFields.length })}
              </button>
              <button
                type="button"
                aria-pressed={changedOnly}
                onClick={() => setChangedOnly(true)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer',
                  changedOnly
                    ? 'bg-[var(--bezel)] text-[var(--text-on-bezel)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
                )}
              >
                {t('detail.changedOnlyToggle', { count: changedCount })}
              </button>
            </div>
          )}
        </div>

        {visibleDiffFields.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 text-xs font-semibold text-[var(--text-secondary)]">
            {t('detail.noChangedFields')}
          </div>
        ) : (
          <div className="space-y-3">
            {visibleDiffFields.map((entry) => {
              const fieldLabel = t(`detail.fields.${entry.field}`, { defaultValue: entry.field });
              return (
                <div
                  key={entry.field}
                  className={cn(
                    'rounded-2xl border bg-[var(--surface-subtle)] p-4 space-y-2.5',
                    entry.changed
                      ? 'border-[var(--butter-pill)]/70'
                      : 'border-[var(--border-subtle)]',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs sm:text-sm font-extrabold text-[var(--text)]">
                        {fieldLabel}
                      </span>
                      {fieldLabel !== entry.field && (
                        <code
                          dir="ltr"
                          className="rounded-md bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]"
                        >
                          {entry.field}
                        </code>
                      )}
                    </div>
                    {entry.changed && (
                      <Chip variant="butter" size="sm">
                        {t('detail.changedBadge')}
                      </Chip>
                    )}
                  </div>

                  <div
                    className={
                      rev.publishedData
                        ? 'grid grid-cols-1 lg:grid-cols-2 gap-3'
                        : 'grid grid-cols-1'
                    }
                  >
                    {rev.publishedData && (
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 space-y-1.5">
                        <div className="text-xs font-extrabold text-[var(--text-muted)]">
                          {t('detail.publishedCol')}
                        </div>
                        <RevisionDiffValue field={entry.field} value={entry.previousValue} muted />
                      </div>
                    )}

                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 space-y-1.5">
                      <div className="text-xs font-extrabold text-[var(--brand-teal)]">
                        {t('detail.proposedCol')}
                      </div>
                      <RevisionDiffValue field={entry.field} value={entry.proposedValue} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <StudentContentPreview contentType={rev.contentType} contentData={rev.contentData} />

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
            {feedbackText && (
              <div className="rounded-2xl border border-[var(--warning-border)] bg-[var(--warning-surface)] px-4 py-3 text-xs font-semibold text-[var(--warning-ink)]">
                {feedbackText}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={(e) => void handleRequestChanges(e)} className="space-y-4">
            <div className="space-y-2">
              <span className="text-xs font-bold text-[var(--text-muted)]">
                {t('detail.quickReasonsLabel')}
              </span>
              <div className="flex flex-wrap gap-2">
                {QUICK_REASON_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleAppendQuickReason(key)}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 text-xs font-bold text-[var(--text-secondary)] transition-colors hover:border-[var(--brand-teal)] hover:text-[var(--text)] cursor-pointer"
                  >
                    <Plus className="h-3 w-3 text-[var(--brand-teal)]" aria-hidden="true" />
                    <span>{t(`detail.quickReasons.${key}`)}</span>
                  </button>
                ))}
              </div>
            </div>

            <Textarea
              ref={commentRef}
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

            <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/95 p-3 shadow-bento backdrop-blur-sm">
              <div>
                {rev.nextPendingRevisionId && (
                  <Checkbox
                    checked={openNextAfterDecision}
                    onChange={(e) => setOpenNextAfterDecision(e.target.checked)}
                    label={t('detail.openNextCheckbox')}
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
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
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
              <span className="font-bold">{t('detail.shortcutsHint')}</span>
              {isPending && (
                <>
                  <span className="inline-flex items-center gap-1">
                    <kbd
                      dir="ltr"
                      className="rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--text)]"
                    >
                      A
                    </kbd>
                    <span>{t('detail.shortcutApprove')}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <kbd
                      dir="ltr"
                      className="rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--text)]"
                    >
                      R
                    </kbd>
                    <span>{t('detail.shortcutRequest')}</span>
                  </span>
                </>
              )}
              {rev.nextPendingRevisionId && (
                <span className="inline-flex items-center gap-1">
                  <kbd
                    dir="ltr"
                    className="rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--text)]"
                  >
                    J
                  </kbd>
                  <span>{t('detail.shortcutNext')}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <kbd
                  dir="ltr"
                  className="rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--text)]"
                >
                  K
                </kbd>
                <span>{t('detail.shortcutQueue')}</span>
              </span>
            </div>
          </form>
        )}
      </Card>

      {/* Decision & Revision History */}
      {rev.decisionHistory && rev.decisionHistory.length > 0 && (
        <Card padding="lg" className="space-y-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-[var(--text)]">
              {t('detail.history.title')}
            </h2>
          </div>

          <div className="space-y-2.5">
            {rev.decisionHistory.map((item) => {
              const itemFb = item.feedback
                ? pickLocalized(item.feedback, item.feedbackAr ?? undefined, i18n.language)
                : null;
              const isCurrent = item.revisionId === rev.revisionId;
              return (
                <div
                  key={item.revisionId}
                  className={cn(
                    'rounded-2xl border p-3.5 space-y-1.5',
                    isCurrent
                      ? 'border-[var(--brand-teal)] bg-[var(--ice-halo-surface)]/40'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)]',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Chip variant="ice" size="sm">
                        <span className="font-mono" dir="ltr">
                          #{item.revisionNumber}
                        </span>
                      </Chip>
                      <RevisionStatusChip status={item.status} />
                      {isCurrent && (
                        <Chip variant="teal" size="sm">
                          {t('detail.history.currentBadge')}
                        </Chip>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                        {formatDateTime(item.reviewedAt ?? item.createdAt, i18n.language)}
                      </span>
                      {!isCurrent && (
                        <Link
                          to={`/reviewer/revisions/${item.revisionId}`}
                          className="text-xs font-bold text-[var(--brand-teal)] hover:underline"
                        >
                          {t('detail.history.inspectRevision')}
                        </Link>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {itemFb
                      ? itemFb
                      : item.status === 'PendingReview'
                        ? t('detail.history.pendingReviewNote')
                        : item.reviewerName
                          ? t('detail.history.reviewedBy', { name: item.reviewerName })
                          : t('history.noFeedback')}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>
      )}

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

      <ConfirmModal
        open={guard.isBlocked}
        onClose={guard.cancelLeave}
        onConfirm={guard.confirmLeave}
        title={t('unsavedGuard.title', { ns: 'common' })}
        description={t('unsavedGuard.description', { ns: 'common' })}
        cancelLabel={t('unsavedGuard.stay', { ns: 'common' })}
        confirmLabel={t('unsavedGuard.leave', { ns: 'common' })}
      />
    </div>
  );
}

export function ReviewerRevisionDetailPage() {
  const { revisionId = '' } = useParams<{ revisionId: string }>();
  const detailQuery = useReviewerRevisionQuery(revisionId);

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

  return (
    <RevisionDetailInner
      key={detailQuery.data.revisionId}
      rev={detailQuery.data}
      onRefetch={() => void detailQuery.refetch()}
    />
  );
}
