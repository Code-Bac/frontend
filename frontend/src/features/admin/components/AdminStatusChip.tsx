import { useTranslation } from 'react-i18next';
import { Chip, type ChipVariant } from '../../../components/ui';
import type { AdminAccountStatus, AiIndexingStatus, RevisionStatus } from '../types';

const REVISION_VARIANT: Record<RevisionStatus, ChipVariant> = {
  Published: 'success',
  PendingReview: 'butter',
  ChangesRequested: 'warning',
  Deleted: 'danger',
};

const USER_STATUS_VARIANT: Record<AdminAccountStatus, ChipVariant> = {
  Active: 'success',
  Suspended: 'warning',
  Banned: 'danger',
};

const SOURCE_STATUS_VARIANT: Record<AiIndexingStatus, ChipVariant> = {
  Indexed: 'success',
  Indexing: 'ice',
  Pending: 'butter',
  Failed: 'danger',
};

export function RevisionStatusChip({ status }: { status: RevisionStatus }) {
  const { t } = useTranslation('admin');
  return (
    <Chip variant={REVISION_VARIANT[status]} size="sm">
      {t(`status.${status}`)}
    </Chip>
  );
}

export function AccountStatusChip({ status }: { status: AdminAccountStatus }) {
  const { t } = useTranslation('admin');
  return (
    <Chip variant={USER_STATUS_VARIANT[status]} size="sm">
      {t(`status.${status}`)}
    </Chip>
  );
}

export function AiSourceStatusChip({ status }: { status: AiIndexingStatus }) {
  const { t } = useTranslation('admin');
  return (
    <Chip variant={SOURCE_STATUS_VARIANT[status]} size="sm">
      {t(`status.${status}`)}
    </Chip>
  );
}
