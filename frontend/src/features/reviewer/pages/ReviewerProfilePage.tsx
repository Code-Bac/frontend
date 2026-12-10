import { useTranslation } from 'react-i18next';
import { AccountProfileView } from '../../../components/layout/AccountProfileView';

export function ReviewerProfilePage() {
  const { t } = useTranslation('reviewer');

  return (
    <AccountProfileView
      title={t('profile.title')}
      subtitle={t('profile.subtitle')}
      roleBadge={t('profile.roleBadge')}
      roleBadgeVariant="lavender"
      deleteConfirmTitle={t('profile.deleteConfirmTitle')}
      deleteConfirmDesc={t('profile.deleteConfirmDesc')}
    />
  );
}
