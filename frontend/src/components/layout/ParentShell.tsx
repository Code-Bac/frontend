import { FileBarChart2, GraduationCap, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PortalBezelShell } from './PortalBezelShell';

export function ParentShell() {
  const { t } = useTranslation('parent');

  return (
    <PortalBezelShell
      homeTo="/parent"
      profileTo="/parent/profile"
      roleLabel={t('shell.roleChip')}
      roleChipVariant="butter"
      workspaceLabel={t('shell.workspaceLabel')}
      navLabel={t('shell.navLabel')}
      openMenuLabel={t('shell.openMenu')}
      profileLabel={t('nav.profile')}
      logoutLabel={t('nav.logout')}
      defaultAvatarKey="nadia"
      railFooter={t('shell.readOnlyRule')}
      navItems={[
        { to: '/parent', end: true, label: t('nav.dashboard'), icon: GraduationCap },
        { to: '/parent/reports', label: t('nav.reports'), icon: FileBarChart2 },
        { to: '/parent/profile', label: t('nav.profile'), icon: User },
      ]}
    />
  );
}
