import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, MailCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { AuthLayout } from '../../../components/layout/AuthLayout';
import { Button, Input } from '../../../components/ui';
import { authApi } from '../api/authApi';

type ForgotValues = { email: string };

export function ForgotPasswordPage() {
  const { t } = useTranslation('auth');
  const [submitted, setSubmitted] = useState(false);

  const schema = z.object({
    email: z.string().trim().email('validation.emailInvalid'),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotValues) => {
    try {
      await authApi.forgotPassword(values.email);
    } finally {
      // Always show identical success message (no account enumeration).
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <AuthLayout>
        <div className="space-y-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]">
            <MailCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-extrabold text-[var(--text)]">
              {t('forgot.successTitle')}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">{t('forgot.successDesc')}</p>
          </div>
          <Link
            to="/login"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[var(--primary)] px-6 py-2.5 text-sm font-bold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
          >
            {t('forgot.backToLogin')}
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="space-y-5">
        <div className="space-y-1.5 text-center">
          <h1 className="text-2xl font-extrabold text-[var(--text)]">{t('forgot.title')}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('forgot.subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            label={t('emailLabel')}
            type="email"
            autoComplete="username"
            spellCheck={false}
            required
            startIcon={<Mail className="h-4 w-4" />}
            placeholder={t('emailPlaceholder')}
            error={errors.email?.message ? t(errors.email.message) : undefined}
            {...register('email')}
          />

          <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
            {isSubmitting ? t('forgot.sending') : t('forgot.submit')}
          </Button>
        </form>

        <div className="text-center">
          <Link
            to="/login"
            className="text-xs font-extrabold text-[var(--brand-teal)] hover:underline"
          >
            {t('forgot.backToLogin')}
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
