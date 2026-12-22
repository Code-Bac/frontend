import { useState } from 'react';
import { ArrowRight, Plus, UserMinus, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { AccountProfileView } from '../../../components/layout/AccountProfileView';
import { useToast } from '../../../app/providers/ToastProvider';
import { Button, Card, ClayAvatar, ConfirmModal } from '../../../components/ui';
import { buttonClasses } from '../../../components/ui/buttonStyles';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { BadgeChip } from '../../student/components/StudentStatusChips';
import { useParentStudentsQuery, useUnlinkStudentMutation } from '../hooks/useParentQueries';
import type { LinkedStudentSummary } from '../types';

export function ParentProfilePage() {
  const { t } = useTranslation('parent');
  const { pushToast } = useToast();
  const studentsQuery = useParentStudentsQuery();
  const unlinkMutation = useUnlinkStudentMutation();
  const [unlinkTarget, setUnlinkTarget] = useState<LinkedStudentSummary | null>(null);
  const students = studentsQuery.data ?? [];

  const handleConfirmUnlink = async () => {
    if (!unlinkTarget) return;
    try {
      await unlinkMutation.mutateAsync(unlinkTarget.studentId);
      pushToast({
        tone: 'success',
        title: t('dashboard.unlinkedToast', { name: unlinkTarget.fullName }),
      });
      setUnlinkTarget(null);
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const linkedStudentsCard = (
    <Card padding="lg" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-[var(--text)]">
            {t('profile.linkedStudentsTitle', { count: students.length })}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/parent?link=1" className={buttonClasses({ variant: 'primary', size: 'sm' })}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('profile.linkAnotherBtn')}</span>
          </Link>
          <Link to="/parent" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            {t('profile.viewDashboard')}
          </Link>
        </div>
      </div>

      {students.length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)]">{t('dashboard.noStudentsDesc')}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {students.map((st) => (
            <div
              key={st.studentId}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 transition-colors hover:border-[var(--brand-teal)] hover:bg-[var(--surface)]"
            >
              <Link
                to={`/parent?student=${encodeURIComponent(st.studentId)}`}
                className="group flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="h-9 w-9 overflow-hidden rounded-full bg-[var(--ice-halo-surface)] shrink-0">
                    <ClayAvatar avatarKey={st.avatarKey || 'youssef'} className="h-9 w-9" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--text)] truncate">
                      {st.fullName}
                    </div>
                    <div className="text-xs tabular-nums text-[var(--text-muted)]">
                      <span className="font-mono" dir="ltr">
                        {st.overallCompletionPercent}%
                      </span>{' '}
                      · {t('dashboard.pointsShort', { count: st.totalPoints })}
                    </div>
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
                <BadgeChip level={st.badgeLevel} />
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<UserMinus className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => setUnlinkTarget(st)}
                >
                  {t('dashboard.unlinkBtn')}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {unlinkTarget && (
        <ConfirmModal
          open={Boolean(unlinkTarget)}
          onClose={() => setUnlinkTarget(null)}
          loading={unlinkMutation.isPending}
          tone="danger"
          title={t('dashboard.unlinkConfirmTitle', { name: unlinkTarget.fullName })}
          description={t('dashboard.unlinkConfirmDesc')}
          confirmLabel={t('dashboard.unlinkBtn')}
          onConfirm={() => void handleConfirmUnlink()}
        />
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
