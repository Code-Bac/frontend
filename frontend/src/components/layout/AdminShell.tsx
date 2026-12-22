import {
  BookCopy,
  ClipboardList,
  Database,
  GitPullRequest,
  LayoutDashboard,
  MessageSquareWarning,
  Sparkles,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PortalBezelShell } from './PortalBezelShell';

export function AdminShell() {
  const { t } = useTranslation('admin');

  return (
    <PortalBezelShell
      homeTo="/admin"
      profileTo="/admin/profile"
      roleLabel={t('users.roles.Admin')}
      roleChipVariant="teal"
      workspaceLabel={t('shell.workspaceLabel')}
      navLabel={t('shell.navLabel')}
      openMenuLabel={t('shell.openMenu')}
      profileLabel={t('nav.profile')}
      logoutLabel={t('nav.logout')}
      defaultAvatarKey="kamal"
      railFooter={t('shell.footerNote')}
      navItems={[
        { to: '/admin', end: true, label: t('nav.dashboard'), icon: LayoutDashboard },
        { to: '/admin/users', label: t('nav.users'), icon: Users },
        {
          to: '/admin/content/subjects',
          label: t('nav.content'),
          icon: BookCopy,
          matchPrefix: '/admin/content',
        },
        {
          to: '/admin/revisions',
          label: t('nav.revisions'),
          icon: GitPullRequest,
          matchPrefix: '/admin/revisions',
        },
        { to: '/admin/ai-questions', label: t('nav.aiQuestions'), icon: Sparkles },
        { to: '/admin/community', label: t('nav.community'), icon: MessageSquareWarning },
        { to: '/admin/audit-log', label: t('nav.auditLog'), icon: ClipboardList },
        { to: '/admin/ai-sources', label: t('nav.aiSources'), icon: Database },
      ]}
    />
  );
}
