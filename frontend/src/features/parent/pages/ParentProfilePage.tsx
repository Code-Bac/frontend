import { Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { AccountProfileView } from '../../../components/layout/AccountProfileView';
import { Card, Chip, ClayAvatar } from '../../../components/ui';
import { buttonClasses } from '../../../components/ui/buttonStyles';
import { useParentStudentsQuery } from '../hooks/useParentQueries';

export function ParentProfilePage() {
  const { t } = useTranslation('parent');
  const studentsQuery = useParentStudentsQuery();
  const students = studentsQuery.data ?? [];

  const linkedStudentsCard = (
    <Card padding="lg" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-[var(--text)]">
            {t('profile.linkedStudentsTitle', { count: students.length })}
          </h2>
        </div>
        <Link to="/parent" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
          {t('profile.viewDashboard')}
        </Link>
      </div>

      {students.length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)]">{t('dashboard.noStudentsDesc')}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {students.map((st) => (
            <div
              key={st.studentId}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="h-9 w-9 overflow-hidden rounded-full bg-[var(--ice-halo-surface)] shrink-0">
                  <ClayAvatar avatarKey={st.avatarKey || 'youssef'} className="h-9 w-9" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--text)] truncate">{st.fullName}</div>
                  <div className="font-mono text-xs text-[var(--text-muted)]">
                    {st.overallCompletionPercent}% ·{' '}
                    {t('dashboard.pointsShort', { count: st.totalPoints })}
                  </div>
                </div>
              </div>
              <Chip variant="ice" size="sm">
                {st.badgeLevel}
              </Chip>
            </div>
          ))}
        </div>
      )}
    </Card>
  );

  return (
    <AccountProfileView
      title={t('profile.title')}
      subtitle={t('profile.subtitle')}
      roleBadge={t('profile.roleBadge')}
      roleBadgeVariant="butter"
      deleteConfirmTitle={t('profile.deleteConfirmTitle')}
      deleteConfirmDesc={t('profile.deleteConfirmDesc')}
      extraSections={linkedStudentsCard}
    />
  );
}
