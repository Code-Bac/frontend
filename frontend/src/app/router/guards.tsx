import { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../providers/AuthProvider';
import type { UserRole } from '../../lib/api/types';
import { Skeleton } from '../../components/ui';
import { getDefaultRouteForUser } from './defaultRoute';

function AuthBootstrapFallback() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-[var(--bg)] p-6">
      <div className="w-full max-w-md space-y-3">
        <Skeleton className="h-8 w-40 mx-auto" />
        <Skeleton variant="card" />
      </div>
    </div>
  );
}

export function RoleGuard({ allowedRoles }: { allowedRoles: UserRole[] }) {
  const { user, isAuthenticated, isBootstrapping, hasBootstrapped, ensureAuthBootstrapped } =
    useAuth();

  useEffect(() => {
    if (!hasBootstrapped) {
      ensureAuthBootstrapped();
    }
  }, [hasBootstrapped, ensureAuthBootstrapped]);

  if (isBootstrapping || !hasBootstrapped) {
    return <AuthBootstrapFallback />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}

export function GuestOnly() {
  const { user, isAuthenticated, isBootstrapping, hasBootstrapped, ensureAuthBootstrapped } =
    useAuth();

  useEffect(() => {
    if (!hasBootstrapped) {
      ensureAuthBootstrapped();
    }
  }, [hasBootstrapped, ensureAuthBootstrapped]);

  if (isBootstrapping || !hasBootstrapped) {
    return <AuthBootstrapFallback />;
  }

  if (isAuthenticated && user) {
    return <Navigate to={getDefaultRouteForUser(user)} replace />;
  }

  return <Outlet />;
}
