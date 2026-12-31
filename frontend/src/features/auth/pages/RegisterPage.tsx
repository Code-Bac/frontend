import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { GraduationCap, KeyRound, Lock, Mail, MailCheck, User, Users } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import { getDefaultRouteForUser } from '../../../app/router/defaultRoute';
import { AuthLayout } from '../../../components/layout/AuthLayout';
import { Button, Checkbox, Input, Tabs } from '../../../components/ui';
import { getApiErrorMessage, getApiErrorMessageDescriptor } from '../../../lib/api/errorMessages';
import { ApiError } from '../../../lib/api/types';
import { env } from '../../../lib/env';
import { isStrongPassword } from '../../../lib/validation/password';
import { authApi } from '../api/authApi';
import { PasswordChecklist } from '../components/PasswordChecklist';
import { useResendVerification } from '../hooks/useResendVerification';

type RegisterRole = 'Student' | 'Parent';

type RegisterValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  linkingCode?: string;
  acceptTerms: boolean;
};

export function RegisterPage() {
  const { t } = useTranslation('auth');
  const { setSessionFromLogin } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefilledEmail = searchParams.get('email')?.trim() ?? '';
  const [role, setRole] = useState<RegisterRole>(
    searchParams.get('role')?.toLowerCase() === 'parent' ? 'Parent' : 'Student',
  );
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
  const [formError, setFormError] = useState<ReturnType<
    typeof getApiErrorMessageDescriptor
  > | null>(null);
  const {
    cooldown: resendCooldown,
    setCooldown: setResendCooldown,
    resending,
    resend,
  } = useResendVerification();

  const schema = z
    .object({
      fullName: z.string().trim().min(2, 'validation.fullNameRequired'),
      email: z.string().trim().email('validation.emailInvalid'),
      password: z.string().refine(isStrongPassword, 'validation.passwordWeak'),
      confirmPassword: z.string().min(1, 'validation.passwordsMismatch'),
      linkingCode: z.string().optional(),
      acceptTerms: z.boolean().refine((val) => val === true, 'validation.termsRequired'),
    })
    .refine((data) => data.password === data.confirmPassword, {
      path: ['confirmPassword'],
      message: 'validation.passwordsMismatch',
    })
    .refine((data) => role !== 'Parent' || Boolean(data.linkingCode?.trim()), {
      path: ['linkingCode'],
      message: 'validation.linkingCodeRequired',
    });

  const {
    register,
    handleSubmit,
    control,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      email: prefilledEmail,
      password: '',
      confirmPassword: '',
      linkingCode: '',
      acceptTerms: false,
    },
  });

  const watchedPassword = useWatch({ control, name: 'password', defaultValue: '' });

  const onSubmit = async (values: RegisterValues) => {
    setFormError(null);
    try {
      if (role === 'Parent') {
        await authApi.registerParent({
          fullName: values.fullName,
          email: values.email,
          password: values.password,
          confirmPassword: values.confirmPassword,
          linkingCode: (values.linkingCode || '').trim(),
        });
      } else {
        await authApi.registerStudent({
          fullName: values.fullName,
          email: values.email,
          password: values.password,
          confirmPassword: values.confirmPassword,
        });
      }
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
          setError('email', {
            type: 'server-translation',
            message: 'errors:EMAIL_ALREADY_REGISTERED',
          });
          return;
        }

        if (err.code === 'INVALID_LINK_CODE') {
          setError('linkingCode', {
            type: 'server-translation',
            message: 'errors:INVALID_LINK_CODE',
          });
          return;
        }

        if (err.errors) {
          let hasFieldErrors = false;

          Object.entries(err.errors).forEach(([field, msgs]) => {
            if (field in values && msgs[0]) {
              setError(field as keyof RegisterValues, {
                type: 'server',
                message: msgs[0],
              });
              hasFieldErrors = true;
            }
          });

          if (hasFieldErrors) return;
        }
      }

      setFormError(getApiErrorMessageDescriptor(err));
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
            className="rounded-2xl border border-[var(--danger-border)]
              bg-[var(--danger-surface)] p-3.5 text-xs font-bold text-[var(--danger-ink)]"
          >
            {formError.type === 'translation' ? t(formError.key) : formError.message}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[var(--text)]">{t('accountRoleLabel')}</span>
            <div>
              <Tabs<RegisterRole>
                variant="segmented"
                ariaLabel={t('accountRoleLabel')}
                value={role}
                onChange={(nextRole) => {
                  setRole(nextRole);
                  clearErrors('linkingCode');
                  setFormError(null);
                }}
                items={[
                  {
                    value: 'Student',
                    label: t('roleStudent'),
                    icon: <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />,
                  },
                  {
                    value: 'Parent',
                    label: t('roleParent'),
                    icon: <Users className="h-3.5 w-3.5" aria-hidden="true" />,
                  },
                ]}
              />
            </div>
          </div>

          <Input
            label={t('fullNameLabel')}
            type="text"
            autoComplete="name"
            enterKeyHint="next"
            required
            startIcon={<User className="h-4 w-4" />}
            placeholder={t('fullNamePlaceholder')}
            error={
              errors.fullName?.message
                ? errors.fullName.type === 'server'
                  ? errors.fullName.message
                  : t(errors.fullName.message)
                : undefined
            }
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
            error={
              errors.email?.message
                ? errors.email.type === 'server'
                  ? errors.email.message
                  : t(errors.email.message)
                : undefined
            }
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
            error={
              errors.password?.message
                ? errors.password.type === 'server'
                  ? errors.password.message
                  : t(errors.password.message)
                : undefined
            }
            {...register('password')}
          />

          <PasswordChecklist password={watchedPassword || ''} />

          <Input
            label={t('confirmPasswordLabel')}
            showPasswordToggle
            autoComplete="new-password"
            enterKeyHint={role === 'Parent' ? 'next' : 'done'}
            required
            startIcon={<Lock className="h-4 w-4" />}
            placeholder={t('confirmPasswordPlaceholder')}
            error={
              errors.confirmPassword?.message
                ? errors.confirmPassword.type === 'server'
                  ? errors.confirmPassword.message
                  : t(errors.confirmPassword.message)
                : undefined
            }
            {...register('confirmPassword')}
          />

          {role === 'Parent' && (
            <Input
              label={t('linkingCodeLabel')}
              hint={t('linkingCodeHint')}
              type="text"
              dir="ltr"
              autoCapitalize="characters"
              spellCheck={false}
              enterKeyHint="done"
              required
              startIcon={<KeyRound className="h-4 w-4" />}
              placeholder={t('linkingCodePlaceholder')}
              error={
                errors.linkingCode?.message
                  ? errors.linkingCode.type === 'server'
                    ? errors.linkingCode.message
                    : t(errors.linkingCode.message)
                  : undefined
              }
              {...register('linkingCode')}
            />
          )}

          <Checkbox
            {...register('acceptTerms')}
            error={
              errors.acceptTerms?.message
                ? errors.acceptTerms.type === 'server'
                  ? errors.acceptTerms.message
                  : t(errors.acceptTerms.message)
                : undefined
            }
            label={
              <span>
                {t('acceptTermsPrefix')}
                <Link
                  to="/terms"
                  onClick={(e) => e.stopPropagation()}
                  className="font-extrabold text-[var(--brand-teal)] underline underline-offset-2"
                >
                  {t('termsLink')}
                </Link>
                {t('acceptTermsAnd')}
                <Link
                  to="/privacy"
                  onClick={(e) => e.stopPropagation()}
                  className="font-extrabold text-[var(--brand-teal)] underline underline-offset-2"
                >
                  {t('privacyLink')}
                </Link>
              </span>
            }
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