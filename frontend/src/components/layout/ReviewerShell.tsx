import { ClipboardCheck, History, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PortalBezelShell } from './PortalBezelShell';

export function ReviewerShell() {
  const { t } = useTranslation('reviewer');

  return (
    <PortalBezelShell
      homeTo="/reviewer"
      profileTo="/reviewer/profile"
      roleLabel={t('shell.roleChip')}
      roleChipVariant="lavender"
      workspaceLabel={t('shell.workspaceLabel')}
      navLabel={t('shell.navLabel')}
      openMenuLabel={t('shell.openMenu')}
      profileLabel={t('nav.profile')}
      logoutLabel={t('nav.logout')}
      defaultAvatarKey="tarek"
      railFooter={t('shell.readOnlyRule')}
      navItems={[
        {
          to: '/reviewer',
          end: true,
          label: t('nav.queue'),
          icon: ClipboardCheck,
          matchPrefix: '/reviewer/revisions',
        },
        { to: '/reviewer/history', label: t('nav.history'), icon: History },
        { to: '/reviewer/profile', label: t('nav.profile'), icon: User },
      ]}
    />
  );
}
