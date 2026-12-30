import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Clock, Lock, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../../../app/providers/AuthProvider';
import { getDefaultRouteForUser } from '../../../app/router/defaultRoute';
import { AuthLayout } from '../../../components/layout/AuthLayout';
import { Button, Chip, Input } from '../../../components/ui';
import { getApiErrorMessageDescriptor } from '../../../lib/api/errorMessages';
import { ApiError } from '../../../lib/api/types';
import { authApi } from '../api/authApi';
import { useResendVerification } from '../hooks/useResendVerification';

type LoginFormValues = {
  email: string;
  password: string;
};

export function LoginPage() {
  const { t } = useTranslation('auth');
  const { setSessionFromLogin } = useAuth();
  const navigate = useNavigate();
  const [authBanner, setAuthBanner] = useState<{
    code: string;
    message: ReturnType<typeof getApiErrorMessageDescriptor>;
  } | null>(null);

  const [lockedCountdown, setLockedCountdown] = useState(0);
  const { cooldown: resendCooldown, resending, resend } = useResendVerification();

  const schema = z.object({
    email: z.string().trim().email('validation.emailInvalid'),
    password: z.string().min(1, 'validation.passwordRequired'),
  });

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (lockedCountdown <= 0) return undefined;
    const id = window.setInterval(() => {
      setLockedCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [lockedCountdown]);

  const onSubmit = async (values: LoginFormValues) => {
    setAuthBanner(null);
    setLockedCountdown(0);

    try {
      const res = await authApi.login(values);
      setSessionFromLogin(res);
      navigate(
        getDefaultRouteForUser({
          ...res.user,
          isFirstLogin: res.isFirstLogin ?? res.user.isFirstLogin,
        }),
        { replace: true },
      );
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : null;

      const code = apiErr?.code ?? 'UNKNOWN_ERROR';
      if (code === 'ACCOUNT_LOCKED') {
        setLockedCountdown(apiErr?.retryAfterSeconds || 45);
      }

      setAuthBanner({
        code,
        message: getApiErrorMessageDescriptor(err),
      });
    }
  };

  const handleResendVerification = async () => {
    await resend(getValues('email'));
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div className="space-y-1.5 text-center">
          <h1 className="text-2xl font-extrabold text-[var(--text)]">{t('loginTitle')}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('loginSubtitle')}</p>
        </div>

        {authBanner && (
          <div
            role="alert"
            className="rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-surface)] p-4 text-xs text-[var(--danger-ink)] space-y-2.5"
          >
            <div className="flex items-start gap-2.5 font-bold">
              {authBanner.code === 'ACCOUNT_LOCKED' ? (
                <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {authBanner.code === 'ACCOUNT_LOCKED' && lockedCountdown > 0
                  ? t('accountLockedCountdown', { count: lockedCountdown })
                  : authBanner.message.type === 'translation'
                    ? t(authBanner.message.key)
                    : authBanner.message.message}
              </span>
            </div>

            {authBanner.code === 'EMAIL_NOT_VERIFIED' && (
              <Button
                variant="outline"
                size="sm"
                loading={resending}
                disabled={resendCooldown > 0}
                onClick={handleResendVerification}
              >
                {resendCooldown > 0
                  ? t('resendIn', { count: resendCooldown })
                  : t('resendVerification')}
              </Button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            label={t('emailLabel')}
            type="email"
            autoComplete="username"
            spellCheck={false}
            autoCapitalize="none"
            enterKeyHint="next"
            required
            startIcon={<Mail className="h-4 w-4" />}
            placeholder={t('emailPlaceholder')}
            error={errors.email?.message ? t(errors.email.message) : undefined}
            {...register('email')}
          />

          <div className="space-y-1.5">
            <Input
              label={t('passwordLabel')}
              showPasswordToggle
              autoComplete="current-password"
              enterKeyHint="done"
              required
              startIcon={<Lock className="h-4 w-4" />}
              placeholder={t('passwordPlaceholder')}
              error={errors.password?.message ? t(errors.password.message) : undefined}
              {...register('password')}
            />
            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-xs font-bold text-[var(--brand-teal)] hover:underline"
              >
                {t('forgotPasswordLink')}
              </Link>
            </div>
          </div>

          <Button type="submit" fullWidth size="lg" loading={isSubmitting} shimmer>
            {isSubmitting ? t('loggingIn') : t('loginButton')}
          </Button>
        </form>

        {/* Disabled Google button */}
        <div className="space-y-3 pt-1">
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="flex min-h-11 w-full items-center justify-between rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2 text-xs font-bold text-[var(--text-muted)] opacity-70 cursor-not-allowed"
          >
            <span className="flex items-center gap-2">
              <span className="font-mono font-extrabold">G</span>
              <span>{t('googleButton')}</span>
            </span>
            <Chip variant="neutral" size="sm">
              {t('comingLater')}
            </Chip>
          </button>

          <p className="text-center text-xs text-[var(--text-secondary)]">
            {t('noAccount')}{' '}
            <Link
              to="/register"
              className="font-extrabold text-[var(--text)] underline underline-offset-4"
            >
              {t('createAccountLink')}
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}
