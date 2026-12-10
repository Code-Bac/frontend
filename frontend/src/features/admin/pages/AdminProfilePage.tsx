import { useTranslation } from 'react-i18next';
import { AccountProfileView } from '../../../components/layout/AccountProfileView';

export function AdminProfilePage() {
  const { t } = useTranslation('admin');

  return (
    <AccountProfileView
      title={t('profile.title')}
      subtitle={t('profile.subtitle')}
      roleBadge={t('profile.roleBadge')}
      roleBadgeVariant="teal"
      deleteConfirmTitle={t('profile.deleteConfirmTitle')}
      deleteConfirmDesc={t('profile.deleteConfirmDesc')}
    />
  );
}
