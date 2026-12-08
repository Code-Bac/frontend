import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail, MailCheck, User } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import { getDefaultRouteForUser } from '../../../app/router/defaultRoute';
import { AuthLayout } from '../../../components/layout/AuthLayout';
import { Button, Input } from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { ApiError } from '../../../lib/api/types';
import { env } from '../../../lib/env';
import { isStrongPassword } from '../../../lib/validation/password';
import { authApi } from '../api/authApi';
import { PasswordChecklist } from '../components/PasswordChecklist';
import { useResendVerification } from '../hooks/useResendVerification';

type RegisterValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export function RegisterPage() {
  const { t } = useTranslation('auth');
  const { setSessionFromLogin } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    cooldown: resendCooldown,
    setCooldown: setResendCooldown,
    resending,
    resend,
  } = useResendVerification();

  const schema = z
    .object({
      fullName: z.string().trim().min(2, t('validation.fullNameRequired')),
      email: z.string().trim().email(t('validation.emailInvalid')),
      password: z.string().refine(isStrongPassword, t('validation.passwordWeak')),
      confirmPassword: z.string().min(1, t('validation.passwordsMismatch')),
    })
    .refine((data) => data.password === data.confirmPassword, {
      path: ['confirmPassword'],
      message: t('validation.passwordsMismatch'),
    });

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  });

  const watchedPassword = useWatch({ control, name: 'password', defaultValue: '' });

  const onSubmit = async (values: RegisterValues) => {
    setFormError(null);
    try {
      await authApi.registerStudent(values);
      if (env.skipEmailVerification) {
        try {
          const loginRes = await authApi.login({
            email: values.email,
            password: values.password,
          });
          setSessionFromLogin(loginRes);
          navigate(
            getDefaultRouteForUser({
              ...loginRes.user,
              isFirstLogin: loginRes.isFirstLogin ?? loginRes.user.isFirstLogin,
            }),
            { replace: true },
          );
          return;
        } catch (loginErr) {
          if (!(loginErr instanceof ApiError && loginErr.code === 'EMAIL_NOT_VERIFIED')) {
            const isRateLimited = loginErr instanceof ApiError && loginErr.code === 'RATE_LIMITED';
            if (!isRateLimited) {
              pushToast({
                tone: 'info',
                title: t('accountCreatedSignIn'),
                description: getApiErrorMessage(loginErr),
              });
            }
            navigate('/login', { replace: true });
            return;
          }
        }
      }
      setRegisteredEmail(values.email);
      setResendCooldown(60);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === 'EMAIL_ALREADY_REGISTERED') {
          setError('email', { message: getApiErrorMessage(err) });
          return;
        }
        if (err.errors) {
          Object.entries(err.errors).forEach(([field, msgs]) => {
            if (field in values && msgs[0]) {
              setError(field as keyof RegisterValues, { message: msgs[0] });
            }
          });
        }
      }
      setFormError(getApiErrorMessage(err));
    }
  };

  const handleResend = async () => {
    if (!registeredEmail) return;
    await resend(registeredEmail);
  };

  if (registeredEmail) {
    return (
      <AuthLayout>
        <div className="space-y-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]">
            <MailCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-[var(--text)]">{t('checkEmailTitle')}</h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {t('checkEmailDesc', { email: registeredEmail })}
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <Button
              variant="secondary"
              fullWidth
              loading={resending}
              disabled={resendCooldown > 0}
              onClick={handleResend}
            >
              {resendCooldown > 0
                ? t('resendIn', { count: resendCooldown })
                : t('resendVerification')}
            </Button>

            <Link
              to="/login"
              className="block text-xs font-extrabold text-[var(--brand-teal)] hover:underline"
            >
              {t('verify.goToLogin')}
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="space-y-5">
        <div className="space-y-1.5 text-center">
          <h1 className="text-2xl font-extrabold text-[var(--text)]">{t('registerTitle')}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('registerSubtitle')}</p>
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-surface)] p-3.5 text-xs font-bold text-[var(--danger-ink)]"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            label={t('fullNameLabel')}
            type="text"
            autoComplete="name"
            enterKeyHint="next"
            required
            startIcon={<User className="h-4 w-4" />}
            placeholder={t('fullNamePlaceholder')}
            error={errors.fullName?.message}
            {...register('fullName')}
          />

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
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label={t('passwordLabel')}
            showPasswordToggle
            autoComplete="new-password"
            enterKeyHint="next"
            required
            startIcon={<Lock className="h-4 w-4" />}
            placeholder={t('passwordPlaceholder')}
            error={errors.password?.message}
            {...register('password')}
          />

          <PasswordChecklist password={watchedPassword || ''} />

          <Input
            label={t('confirmPasswordLabel')}
            showPasswordToggle
            autoComplete="new-password"
            enterKeyHint="done"
            required
            startIcon={<Lock className="h-4 w-4" />}
            placeholder={t('confirmPasswordPlaceholder')}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <Button type="submit" fullWidth size="lg" loading={isSubmitting} shimmer>
            {isSubmitting ? t('registering') : t('registerButton')}
          </Button>
        </form>

        <p className="text-center text-xs text-[var(--text-secondary)]">
          {t('haveAccount')}{' '}
          <Link
            to="/login"
            className="font-extrabold text-[var(--text)] underline underline-offset-4"
          >
            {t('signInLink')}
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
