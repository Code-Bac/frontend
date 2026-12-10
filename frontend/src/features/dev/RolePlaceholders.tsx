import { Card, Chip } from '../../components/ui';

export function FutureRoleStubPage({ roleName }: { roleName: string }) {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-[var(--bg)] p-6">
      <Card padding="lg" className="max-w-md w-full text-center space-y-3">
        <Chip variant="neutral">Coming later</Chip>
        <h1 className="text-xl font-extrabold text-[var(--text)]">{roleName} Portal</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          This role portal is intentionally stubbed outside the current sprint scope.
        </p>
      </Card>
    </div>
  );
}
