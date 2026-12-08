import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../app/providers/ToastProvider';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { authApi } from '../api/authApi';

export function useResendVerification(initialCooldown = 0) {
  const { t } = useTranslation('auth');
  const { pushToast } = useToast();
  const [cooldown, setCooldown] = useState(initialCooldown);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const id = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const resend = async (rawEmail: string): Promise<boolean> => {
    const email = rawEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      pushToast({ tone: 'danger', title: t('validation.emailInvalid') });
      return false;
    }
    if (cooldown > 0 || resending) return false;

    setResending(true);
    try {
      await authApi.resendVerification(email);
      setCooldown(60);
      pushToast({ tone: 'success', title: t('verificationResent') });
      return true;
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
      return false;
    } finally {
      setResending(false);
    }
  };

  return {
    cooldown,
    setCooldown,
    resending,
    resend,
  };
}
