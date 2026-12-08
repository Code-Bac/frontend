import { Outlet } from 'react-router-dom';
import { DevRoleSwitcher } from '../../components/layout/DevRoleSwitcher';
import { NetworkBanners } from '../../components/layout/NetworkBanners';
import { SessionExpiredModal } from '../../components/layout/SessionExpiredModal';

export function RootChrome() {
  return (
    <>
      <NetworkBanners />
      <Outlet />
      <SessionExpiredModal />
      <DevRoleSwitcher />
    </>
  );
}
