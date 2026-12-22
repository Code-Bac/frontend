import { useState } from 'react';
import { AlertCircle, ArrowLeft, Code2, Info, MessageSquareWarning, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../../app/providers/ToastProvider';
import { Button, Card, Chip, ConfirmModal, ErrorState, Skeleton } from '../../../components/ui';
import { buttonClasses } from '../../../components/ui/buttonStyles';
import { useUnsavedChangesGuard } from '../../../hooks/useUnsavedChangesGuard';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { formatDateTime, pickLocalized } from '../../../lib/utils/format';
import { AdminContentFormFields } from '../components/AdminContentFormFields';
import { RevisionStatusChip } from '../components/AdminStatusChip';
import {
  useAdminReferencesQuery,
  useAdminRevisionQuery,
  useResubmitRevisionMutation,
} from '../hooks/useAdminQueries';
import type {
  AdminContentDataMap,
  AdminContentType,
  AdminReferenceOptions,
  AdminRevisionDetail,
} from '../types';
import { sanitizeContentForSubmit, validateAdminContentForm } from '../utils/contentFormHelpers';

function RevisionFormInner({
  revision,
  refs,
}: {
  revision: AdminRevisionDetail;
  refs: AdminReferenceOptions;
}) {
  const { t, i18n } = useTranslation('admin');
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<AdminContentDataMap[AdminContentType]>(
    revision.contentData,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDirty, setIsDirty] = useState(false);
  const [showJson, setShowJson] = useState(false);

  const resubmitMutation = useResubmitRevisionMutation(revision.revisionId);
  const canEdit = revision.status === 'ChangesRequested' || revision.status === 'PendingReview';
  const guard = useUnsavedChangesGuard(canEdit && isDirty && !resubmitMutation.isPending);
  const errorCount = Object.keys(errors).length;
  const feedbackText = revision.reviewerFeedback
    ? pickLocalized(
        revision.reviewerFeedback,
        revision.reviewerFeedbackAr ?? undefined,
        i18n.language,
      )
    : null;

  const handleResubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    const nextErrors = validateAdminContentForm(revision.contentType, formData, t);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      const payload = sanitizeContentForSubmit(revision.contentType, formData);
      await resubmitMutation.mutateAsync(payload);
      guard.allowNextNavigation();
      setIsDirty(false);
      pushToast({ tone: 'success', title: t('revisions.resubmittedToast') });
      navigate(`/admin/content/${revision.contentType}`);
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      {/* Reviewer Feedback Callout */}
      <Card
        padding="lg"
        className={
          revision.reviewerFeedback
            ? 'border border-[var(--warning-border)] bg-[var(--warning-surface)] text-[var(--warning-ink)] space-y-2'
            : 'space-y-2'
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-extrabold text-sm">
            <MessageSquareWarning className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('revisions.reviewerFeedbackTitle')}</span>
          </div>
          {revision.reviewedAt && (
            <span className="text-xs tabular-nums opacity-80">
              {t('revisions.reviewedAt', {
                date: formatDateTime(revision.reviewedAt, i18n.language),
              })}
            </span>
          )}
        </div>
        <p className="text-sm font-semibold leading-relaxed">
          {feedbackText || t('revisions.noFeedbackYet', { status: t(`status.${revision.status}`) })}
        </p>
      </Card>

      {!canEdit && (
        <div className="rounded-[24px] border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 text-xs sm:text-sm font-semibold text-[var(--text-secondary)] flex items-start gap-2.5">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-[var(--brand-teal)]" aria-hidden="true" />
          <span>{t('revisions.readOnlyNotice')}</span>
        </div>
      )}

      {/* Editable Content Form */}
      <form onSubmit={(e) => void handleResubmit(e)} className="space-y-5">
        <fieldset disabled={!canEdit} className="space-y-5 disabled:opacity-80">
          <Card padding="lg">
            <AdminContentFormFields
              type={revision.contentType}
              value={formData}
              onChange={(next) => {
                setFormData(next);
                setIsDirty(true);
                if (Object.keys(errors).length > 0) setErrors({});
              }}
              refs={refs}
              errors={errors}
            />
          </Card>
        </fieldset>

        {errorCount > 0 && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-surface)] px-4 py-3 text-xs font-bold text-[var(--danger-ink)]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('editor.validationSummary', { count: errorCount })}</span>
          </div>
        )}

        {/* Raw JSON Snapshot Inspection */}
        <div className="space-y-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<Code2 className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setShowJson((v) => !v)}
          >
            {t('revisions.jsonSnapshotToggle')}
          </Button>
          {showJson && (
            <pre
              dir="ltr"
              className="overflow-x-auto rounded-2xl border border-[var(--bezel-border)] bg-[var(--bezel-console)] p-4 font-mono text-xs text-[var(--ice-halo)]"
            >
              {JSON.stringify(formData, null, 2)}
            </pre>
          )}
        </div>

        <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/95 p-3 shadow-bento backdrop-blur-sm">
          <div>
            {canEdit && isDirty && (
              <Chip variant="butter" size="sm">
                {t('editor.unsavedChanges')}
              </Chip>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/admin/content/${revision.contentType}`}
              className={buttonClasses({ variant: 'ghost', size: 'md' })}
            >
              {t('common.cancel')}
            </Link>
            {canEdit && (
              <Button
                type="submit"
                loading={resubmitMutation.isPending}
                leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
              >
                {t('revisions.updateAndResubmit')}
              </Button>
            )}
          </div>
        </div>
      </form>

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

export function AdminRevisionPage() {
  const { revisionId = '' } = useParams<{ revisionId: string }>();
  const { t, i18n } = useTranslation('admin');

  const revisionQuery = useAdminRevisionQuery(revisionId);
  const refsQuery = useAdminReferencesQuery();

  if (revisionQuery.isLoading || refsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton variant="card" />
        <Skeleton variant="card" className="h-64" />
      </div>
    );
  }

  if (revisionQuery.isError || !revisionQuery.data || refsQuery.isError || !refsQuery.data) {
    return <ErrorState onRetry={() => void revisionQuery.refetch()} />;
  }

  const rev = revisionQuery.data;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <Link
            to={`/admin/content/${rev.contentType}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--brand-teal)] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>{t('common.backToContent')}</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
            {t('revisions.title')}
          </h1>
          <p className="text-xs tabular-nums text-[var(--text-muted)]">
            {t('revisions.submittedAt', { date: formatDateTime(rev.createdAt, i18n.language) })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Chip variant="neutral" size="sm">
            {t(`contentTypes.${rev.contentType}`)}
          </Chip>
          <Chip variant="ice" size="sm">
            {t('revisions.revisionLabel', { num: rev.revisionNumber })}
          </Chip>
          <RevisionStatusChip status={rev.status} />
        </div>
      </div>

      <RevisionFormInner key={rev.revisionId} revision={rev} refs={refsQuery.data} />
    </div>
  );
}
