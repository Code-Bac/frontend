import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, MailWarning } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../../../components/layout/AuthLayout';
import { Button, Input } from '../../../components/ui';
import { authApi } from '../api/authApi';
import { useResendVerification } from '../hooks/useResendVerification';

function VerifyEmailInner({ token, initialEmail }: { token: string; initialEmail: string }) {
  const { t } = useTranslation('auth');
  const [status, setStatus] = useState<'verifying' | 'success' | 'invalid'>(
    token ? 'verifying' : 'invalid',
  );
  const [resendEmail, setResendEmail] = useState(initialEmail);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const { cooldown, resending, resend } = useResendVerification();

  useEffect(() => {
    if (!token) return;
    let active = true;
    authApi
      .verifyEmail(token)
      .then(() => {
        if (active) setStatus('success');
      })
      .catch(() => {
        if (active) setStatus('invalid');
      });
    return () => {
      active = false;
    };
  }, [token]);

  const effectiveStatus = !token ? 'invalid' : status;

  const handleResend = async () => {
    const trimmed = resendEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError(t('validation.emailInvalid'));
      return;
    }
    setEmailError(undefined);
    await resend(trimmed);
  };

  if (effectiveStatus === 'verifying') {
    return (
      <AuthLayout>
        <div className="space-y-4 py-6 text-center">
          <Loader2
            className="mx-auto h-10 w-10 animate-spin text-[var(--brand-teal)]"
            aria-hidden="true"
          />
          <h1 className="text-xl font-extrabold text-[var(--text)]">
            {t('verify.verifyingTitle')}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('verify.verifyingDesc')}</p>
        </div>
      </AuthLayout>
    );
  }

  if (effectiveStatus === 'success') {
    return (
      <AuthLayout>
        <div className="space-y-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--success-surface)] text-[var(--success-ink)]">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-extrabold text-[var(--text)]">
              {t('verify.successTitle')}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">{t('verify.successDesc')}</p>
          </div>
          <Link
            to="/login"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--primary)] px-7 py-3.5 text-sm font-bold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
          >
            {t('verify.goToLogin')}
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--danger-surface)] text-[var(--danger-ink)]">
          <MailWarning className="h-7 w-7" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-extrabold text-[var(--text)]">{t('verify.invalidTitle')}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('verify.invalidDesc')}</p>
        </div>

        <div className="space-y-3 text-start">
          <Input
            label={t('emailLabel')}
            type="email"
            value={resendEmail}
            onChange={(e) => {
              setResendEmail(e.target.value);
              if (emailError) setEmailError(undefined);
            }}
            error={emailError}
            placeholder={t('emailPlaceholder')}
          />
          <Button
            fullWidth
            variant="secondary"
            loading={resending}
            disabled={!resendEmail.trim() || cooldown > 0}
            onClick={handleResend}
          >
            {cooldown > 0 ? t('resendIn', { count: cooldown }) : t('resendVerification')}
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
}

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const emailParam = params.get('email') || '';

  return <VerifyEmailInner key={token} token={token} initialEmail={emailParam} />;
}
