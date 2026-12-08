import { useTranslation } from 'react-i18next';
import { Card, Chip } from '../../components/ui';

export function StudentPlaceholderPage({ title }: { title: string }) {
  const { t } = useTranslation('student');
  return (
    <Card padding="lg" className="space-y-3">
      <Chip variant="ice">Phase 2 Target</Chip>
      <h1 className="text-2xl font-extrabold text-[var(--text)]">{title}</h1>
      <p className="text-sm text-[var(--text-secondary)]">{t('shell.phase2Notice')}</p>
    </Card>
  );
}

export function AdminPlaceholderPage({ title }: { title: string }) {
  const { t } = useTranslation('admin');
  return (
    <Card padding="lg" className="space-y-3">
      <Chip variant="lavender">Phase 3 Target</Chip>
      <h1 className="text-2xl font-extrabold text-[var(--text)]">{title}</h1>
      <p className="text-sm text-[var(--text-secondary)]">{t('shell.phase3Notice')}</p>
    </Card>
  );
}

export function FutureRoleStubPage({ roleName }: { roleName: string }) {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-[var(--bg)] p-6">
      <Card padding="lg" className="max-w-md text-center space-y-2">
        <Chip variant="neutral">Coming later</Chip>
        <h1 className="text-xl font-extrabold text-[var(--text)]">{roleName} Portal</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Router guard and route structure are ready for this role.
        </p>
      </Card>
    </div>
  );
}
