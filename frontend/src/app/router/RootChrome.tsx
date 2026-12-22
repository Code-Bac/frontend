import { Outlet } from 'react-router-dom';
import { DevRoleSwitcher } from '../../components/layout/DevRoleSwitcher';
import { NetworkBanners } from '../../components/layout/NetworkBanners';
import { SessionExpiredModal } from '../../components/layout/SessionExpiredModal';
import { RouteTitleSync } from './RouteTitleSync';
import { ScrollManager } from './ScrollManager';

export function RootChrome() {
  return (
    <>
      <ScrollManager />
      <RouteTitleSync />
      <NetworkBanners />
      <Outlet />
      <SessionExpiredModal />
      <DevRoleSwitcher />
    </>
  );
}
