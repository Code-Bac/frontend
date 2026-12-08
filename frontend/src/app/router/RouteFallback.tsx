import { Skeleton } from '../../components/ui';

export function RouteFallback() {
  return (
    <div className="min-h-[50dvh] flex items-center justify-center p-6">
      <div className="w-full max-w-lg space-y-3">
        <Skeleton className="h-7 w-44" />
        <Skeleton variant="card" />
      </div>
    </div>
  );
}
