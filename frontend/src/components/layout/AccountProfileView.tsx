import { useState, type ReactNode } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Lock, ShieldAlert, User } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../../app/providers/AuthProvider';
import { useToast } from '../../app/providers/ToastProvider';
import { PasswordChecklist } from '../../features/auth/components/PasswordChecklist';
import { apiRequest } from '../../lib/api/client';
import { getApiErrorMessage } from '../../lib/api/errorMessages';
import type { UserSummary } from '../../lib/api/types';
import { isStrongPassword } from '../../lib/validation/password';
import { Button, Card, Chip, ConfirmModal, Input, Select, type ChipVariant } from '../ui';
import { LanguageToggle } from './LanguageToggle';
import { ThemeSelector } from './ThemeToggle';

export interface AccountProfileViewProps {
  title: string;
  subtitle: string;
  roleBadge: string;
  roleBadgeVariant?: ChipVariant;
  deleteConfirmTitle: string;
  deleteConfirmDesc: string;
  extraSections?: ReactNode;
}

export function AccountProfileView({
  title,
  subtitle,
  roleBadge,
  roleBadgeVariant = 'teal',
  deleteConfirmTitle,
  deleteConfirmDesc,
  extraSections,
}: AccountProfileViewProps) {
  const { t } = useTranslation('common');
  const { user, updateUser, logout } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [fullNameError, setFullNameError] = useState<string | undefined>(undefined);
  const [gender, setGender] = useState<string>(user?.gender || '');
  const [deleteOpen, setDeleteOpen] = useState(false);

  const pwSchema = z
    .object({
      currentPassword: z.string().min(1, t('accountProfile.validationCurrentPw')),
      newPassword: z
        .string()
        .refine(isStrongPassword, t('validation.passwordWeak', { ns: 'auth' })),
      confirmPassword: z.string().min(1, t('accountProfile.validationConfirmPw')),
    })
    .refine((d) => d.newPassword === d.confirmPassword, {
      path: ['confirmPassword'],
      message: t('validation.passwordsMismatch', { ns: 'auth' }),
    });

  type PwValues = z.infer<typeof pwSchema>;
  const {
    register,
    handleSubmit,
    control,
    reset: resetPwForm,
    formState: { errors: pwErrors },
  } = useForm<PwValues>({
    resolver: zodResolver(pwSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const watchedNewPassword = useWatch({ control, name: 'newPassword', defaultValue: '' });

  const profileMutation = useMutation({
    mutationFn: (payload: { fullName: string; gender: 'Male' | 'Female' | null }) =>
      apiRequest<UserSummary>('/users/profile', { method: 'PUT', body: payload }),
    onSuccess: (updated) => {
      updateUser(updated);
      pushToast({ tone: 'success', title: t('accountProfile.savedToast') });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const pwMutation = useMutation({
    mutationFn: (values: PwValues) =>
      apiRequest<void>('/auth/change-password', { method: 'POST', body: values }),
    onSuccess: () => {
      resetPwForm();
      pushToast({ tone: 'success', title: t('accountProfile.passwordChanged') });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiRequest<void>('/users/me', { method: 'DELETE' }),
    onSuccess: async () => {
      setDeleteOpen(false);
      await logout();
      navigate('/', { replace: true });
    },
    onError: (err) => {
      setDeleteOpen(false);
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const handleSaveProfile = () => {
    const cleanName = fullName.trim();
    if (cleanName.length < 2) {
      setFullNameError(t('accountProfile.validationName'));
      return;
    }
    setFullNameError(undefined);
    profileMutation.mutate({
      fullName: cleanName,
      gender: gender === 'Male' || gender === 'Female' ? gender : null,
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">{title}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{subtitle}</p>
        </div>
        <Chip variant={roleBadgeVariant} size="sm">
          {roleBadge}
        </Chip>
      </div>

      {extraSections}

      {/* Account Details */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-[var(--text)]">
            {t('accountProfile.accountSection')}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={t('accountProfile.fullNameLabel')}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (fullNameError) setFullNameError(undefined);
            }}
            error={fullNameError}
          />
          <Input
            label={t('accountProfile.emailLabel')}
            value={user?.email || ''}
            disabled
            dir="ltr"
          />
        </div>

        <Select
          label={t('accountProfile.genderLabel')}
          value={gender}
          onChange={(e) => setGender(e.target.value)}
          options={[
            { value: '', label: t('accountProfile.genderOptions.unset') },
            { value: 'Male', label: t('accountProfile.genderOptions.Male') },
            { value: 'Female', label: t('accountProfile.genderOptions.Female') },
          ]}
        />

        <div className="flex justify-end">
          <Button
            onClick={handleSaveProfile}
            loading={profileMutation.isPending}
            leftIcon={<Check className="h-4 w-4" aria-hidden="true" />}
          >
            {t('accountProfile.saveProfile')}
          </Button>
        </div>
      </Card>

      {/* Preferences */}
      <Card padding="lg" className="space-y-4">
        <h2 className="text-lg font-extrabold text-[var(--text)]">
          {t('accountProfile.preferencesSection')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {t('accountProfile.languageLabel')}
            </span>
            <div>
              <LanguageToggle variant="surface" />
            </div>
          </div>
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {t('accountProfile.themeLabel')}
            </span>
            <ThemeSelector />
          </div>
        </div>
      </Card>

      {/* Change Password */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-[var(--text)]">
            {t('accountProfile.securitySection')}
          </h2>
        </div>

        <form onSubmit={handleSubmit((v) => pwMutation.mutate(v))} className="space-y-4">
          <Input
            label={t('accountProfile.currentPassword')}
            showPasswordToggle
            autoComplete="current-password"
            error={pwErrors.currentPassword?.message}
            {...register('currentPassword')}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={t('accountProfile.newPassword')}
              showPasswordToggle
              autoComplete="new-password"
              error={pwErrors.newPassword?.message}
              {...register('newPassword')}
            />
            <Input
              label={t('accountProfile.confirmPassword')}
              showPasswordToggle
              autoComplete="new-password"
              error={pwErrors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
          </div>
          <PasswordChecklist password={watchedNewPassword} />
          <div className="flex justify-end">
            <Button type="submit" loading={pwMutation.isPending}>
              {t('accountProfile.changePassword')}
            </Button>
          </div>
        </form>
      </Card>

      {/* Danger Zone */}
      <Card
        padding="lg"
        className="space-y-3 border border-[var(--danger-border)] bg-[var(--surface)]"
      >
        <div className="flex items-center gap-2 text-[var(--danger-ink)]">
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          <h2 className="text-lg font-extrabold">{t('accountProfile.dangerSection')}</h2>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">{t('accountProfile.dangerDesc')}</p>
        <div>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            {t('accountProfile.deleteAccount')}
          </Button>
        </div>
      </Card>

      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        loading={deleteMutation.isPending}
        title={deleteConfirmTitle}
        description={deleteConfirmDesc}
        confirmLabel={t('accountProfile.deleteAccount')}
        onConfirm={() => deleteMutation.mutate()}
      />
    </div>
  );
}
