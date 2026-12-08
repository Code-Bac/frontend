import { Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider';
import { Button, Chip, Modal } from '../ui';

export function SessionExpiredModal() {
  const { t } = useTranslation('common');
  const { sessionExpiredOpen, dismissSessionExpired } = useAuth();
  const navigate = useNavigate();

  const handleGoToLogin = () => {
    dismissSessionExpired();
    navigate('/login', { replace: true });
  };

  return (
    <Modal
      open={sessionExpiredOpen}
      onClose={dismissSessionExpired}
      title={t('sessionExpiredTitle')}
      size="sm"
      closeOnBackdropClick={false}
      hideCloseButton
      badge={
        <Chip variant="butter" icon={<Clock className="h-3.5 w-3.5" />}>
          401
        </Chip>
      }
      footer={
        <Button variant="primary" fullWidth autoFocus onClick={handleGoToLogin}>
          {t('sessionExpiredCta')}
        </Button>
      }
    >
      <p>{t('sessionExpiredDesc')}</p>
    </Modal>
  );
}
