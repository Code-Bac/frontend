import { useState } from 'react';
import { AlertCircle, ArrowLeft, Info, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../../app/providers/ToastProvider';
import { Button, Card, Chip, ConfirmModal, ErrorState, Skeleton } from '../../../components/ui';
import { buttonClasses } from '../../../components/ui/buttonStyles';
import { useUnsavedChangesGuard } from '../../../hooks/useUnsavedChangesGuard';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { AdminContentFormFields } from '../components/AdminContentFormFields';
import {
  createDefaultContentData,
  sanitizeContentForSubmit,
  validateAdminContentForm,
} from '../utils/contentFormHelpers';
import {
  useAdminContentItemQuery,
  useAdminReferencesQuery,
  useSaveAndSubmitContentMutation,
} from '../hooks/useAdminQueries';
import {
  ADMIN_CONTENT_TYPES,
  type AdminContentDataMap,
  type AdminContentType,
  type AdminReferenceOptions,
} from '../types';

function isValidType(val?: string): val is AdminContentType {
  return Boolean(val && (ADMIN_CONTENT_TYPES as readonly string[]).includes(val));
}

function EditorFormInner({
  contentType,
  itemId,
  initialData,
  refs,
}: {
  contentType: AdminContentType;
  itemId?: string;
  initialData: AdminContentDataMap[AdminContentType];
  refs: AdminReferenceOptions;
}) {
  const { t } = useTranslation('admin');
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<AdminContentDataMap[AdminContentType]>(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDirty, setIsDirty] = useState(false);
  const saveMutation = useSaveAndSubmitContentMutation(contentType, itemId);
  const errorCount = Object.keys(errors).length;
  const guard = useUnsavedChangesGuard(isDirty && !saveMutation.isPending);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateAdminContentForm(contentType, formData, t);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      const payload = sanitizeContentForSubmit(contentType, formData);
      const res = await saveMutation.mutateAsync(payload);
      guard.allowNextNavigation();
      setIsDirty(false);
      pushToast({
        tone: 'success',
        title: t('editor.submittedToast', { num: res.revisionNumber }),
      });
      navigate(`/admin/content/${contentType}`);
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
      <div className="rounded-[24px] border border-[var(--border)] bg-[var(--ice-halo-surface)] px-4 py-3 text-xs sm:text-sm font-semibold text-[var(--ice-halo-ink)] flex items-start gap-2.5">
        <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{t('editor.pendingNotice')}</span>
      </div>

      <Card padding="lg">
        <AdminContentFormFields
          type={contentType}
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

      {errorCount > 0 && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-surface)] px-4 py-3 text-xs font-bold text-[var(--danger-ink)]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t('editor.validationSummary', { count: errorCount })}</span>
        </div>
      )}

      <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/95 p-3 shadow-bento backdrop-blur-sm">
        <div>
          {isDirty && (
            <Chip variant="butter" size="sm">
              {t('editor.unsavedChanges')}
            </Chip>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={`/admin/content/${contentType}`}
            className={buttonClasses({ variant: 'ghost', size: 'md' })}
          >
            {t('common.cancel')}
          </Link>
          <Button
            type="submit"
            loading={saveMutation.isPending}
            leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
          >
            {t('editor.saveAndSubmit')}
          </Button>
        </div>
      </div>

      <ConfirmModal
        open={guard.isBlocked}
        onClose={guard.cancelLeave}
        onConfirm={guard.confirmLeave}
        title={t('unsavedGuard.title', { ns: 'common' })}
        description={t('unsavedGuard.description', { ns: 'common' })}
        cancelLabel={t('unsavedGuard.stay', { ns: 'common' })}
        confirmLabel={t('unsavedGuard.leave', { ns: 'common' })}
      />
    </form>
  );
}

export function AdminContentEditorPage() {
  const { type, id } = useParams<{ type: string; id?: string }>();
  const { t } = useTranslation('admin');

  const validType = isValidType(type);
  const contentType: AdminContentType = validType ? type : 'subjects';
  const isEdit = Boolean(id);

  const refsQuery = useAdminReferencesQuery(validType);
  const itemQuery = useAdminContentItemQuery(contentType, validType ? id : undefined);

  if (!validType) {
    return <Navigate to="/admin/content/subjects" replace />;
  }

  if (refsQuery.isLoading || (isEdit && itemQuery.isLoading)) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton variant="card" className="h-72" />
      </div>
    );
  }

  if (refsQuery.isError || !refsQuery.data) {
    return <ErrorState onRetry={() => void refsQuery.refetch()} />;
  }

  if (isEdit && (itemQuery.isError || !itemQuery.data)) {
    return <ErrorState onRetry={() => void itemQuery.refetch()} />;
  }

  const initialData = isEdit
    ? itemQuery.data!.data
    : createDefaultContentData(contentType, refsQuery.data);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            to={`/admin/content/${contentType}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--brand-teal)] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>{t('common.backToContent')}</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
            {t(isEdit ? 'editor.editTitle' : 'editor.newTitle', {
              type: t(`contentTypes.${contentType}`),
            })}
          </h1>
        </div>
        <Chip variant="teal" size="sm">
          {t(`contentTypes.${contentType}`)}
        </Chip>
      </div>

      <EditorFormInner
        key={`${contentType}-${id ?? 'new'}`}
        contentType={contentType}
        itemId={id}
        initialData={initialData}
        refs={refsQuery.data}
      />
    </div>
  );
}
