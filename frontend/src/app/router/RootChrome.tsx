import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { NetworkBanners } from '../../components/layout/NetworkBanners';
import { SessionExpiredModal } from '../../components/layout/SessionExpiredModal';
import { env } from '../../lib/env';
import { RouteTitleSync } from './RouteTitleSync';
import { ScrollManager } from './ScrollManager';

const DevRoleSwitcher =
  __ENABLE_MOCKS__ && (env.isDev || env.useMocks)
    ? lazy(() =>
        import('../../components/layout/DevRoleSwitcher').then((m) => ({
          default: m.DevRoleSwitcher,
        })),
      )
    : null;

export function RootChrome() {
  return (
    <>
      <ScrollManager />
      <RouteTitleSync />
      <NetworkBanners />
      <Outlet />
      <SessionExpiredModal />
      {DevRoleSwitcher && (
        <Suspense fallback={null}>
          <DevRoleSwitcher />
        </Suspense>
      )}
    </>
  );
}
