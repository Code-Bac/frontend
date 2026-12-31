import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, KeyRound, Lock, ShieldAlert } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { AuthLayout } from '../../../components/layout/AuthLayout';
import { Button, Input } from '../../../components/ui';
import { getApiErrorMessageDescriptor } from '../../../lib/api/errorMessages';
import { ApiError } from '../../../lib/api/types';
import { isStrongPassword } from '../../../lib/validation/password';
import { authApi } from '../api/authApi';
import { PasswordChecklist } from '../components/PasswordChecklist';

type ResetValues = {
  password: string;
  confirmPassword: string;
};

export function ResetPasswordPage() {
  const { t } = useTranslation('auth');
  const [params] = useSearchParams();
  const token = params.get('token') || '';

  const [tokenInvalid, setTokenInvalid] = useState(
    !token || token === 'expired' || token === 'invalid',
  );
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<ReturnType<
    typeof getApiErrorMessageDescriptor
  > | null>(null);

  const schema = z
    .object({
      password: z.string().refine(isStrongPassword, 'validation.passwordWeak'),
      confirmPassword: z.string().min(1, 'validation.passwordsMismatch'),
    })
    .refine((data) => data.password === data.confirmPassword, {
      path: ['confirmPassword'],
      message: 'validation.passwordsMismatch',
    });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const watchedPassword = useWatch({ control, name: 'password', defaultValue: '' });

  const onSubmit = async (values: ResetValues) => {
    setServerError(null);
    try {
      await authApi.resetPassword({
        token,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'INVALID_OR_EXPIRED_TOKEN') {
        setTokenInvalid(true);
        return;
      }
      setServerError(getApiErrorMessageDescriptor(err));
    }
  };

  if (tokenInvalid) {
    return (
      <AuthLayout>
        <div className="space-y-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--danger-surface)] text-[var(--danger-ink)]">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-extrabold text-[var(--text)]">
              {t('reset.invalidTokenTitle')}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">{t('reset.invalidTokenDesc')}</p>
          </div>
          <Link
            to="/forgot-password"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[var(--primary)] px-6 py-2.5 text-sm font-bold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
          >
            {t('reset.requestNewLink')}
          </Link>
        </div>
      </AuthLayout>
    );
  }

  if (done) {
    return (
      <AuthLayout>
        <div className="space-y-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--success-surface)] text-[var(--success-ink)]">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-extrabold text-[var(--text)]">
              {t('reset.successTitle')}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">{t('reset.successDesc')}</p>
          </div>
          <Link
            to="/login"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[var(--primary)] px-6 py-2.5 text-sm font-bold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
          >
            {t('verify.goToLogin')}
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="space-y-5">
        <div className="space-y-1.5 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]">
            <KeyRound className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold text-[var(--text)]">{t('reset.title')}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('reset.subtitle')}</p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-2xl border border-[var(--danger-border)]
              bg-[var(--danger-surface)] p-3.5 text-xs font-bold text-[var(--danger-ink)]"
          >
            {serverError.type === 'translation' ? t(serverError.key) : serverError.message}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            label={t('reset.newPasswordLabel')}
            showPasswordToggle
            autoComplete="new-password"
            required
            startIcon={<Lock className="h-4 w-4" />}
            error={errors.password?.message ? t(errors.password.message) : undefined}
            {...register('password')}
          />

          <PasswordChecklist password={watchedPassword || ''} />

          <Input
            label={t('confirmPasswordLabel')}
            showPasswordToggle
            autoComplete="new-password"
            required
            startIcon={<Lock className="h-4 w-4" />}
            error={errors.confirmPassword?.message ? t(errors.confirmPassword.message) : undefined}
            {...register('confirmPassword')}
          />

          <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
            {isSubmitting ? t('reset.submitting') : t('reset.submit')}
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
}
