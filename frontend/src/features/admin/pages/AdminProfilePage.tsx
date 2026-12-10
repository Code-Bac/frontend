import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Lock, ShieldAlert, User } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import { LanguageToggle } from '../../../components/layout/LanguageToggle';
import { ThemeSelector } from '../../../components/layout/ThemeToggle';
import { Button, Card, Chip, ConfirmModal, Input, Select } from '../../../components/ui';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { isStrongPassword } from '../../../lib/validation/password';
import { PasswordChecklist } from '../../auth/components/PasswordChecklist';
import { adminApi } from '../api/adminApi';
import { useUpdateAdminProfileMutation } from '../hooks/useAdminQueries';

export function AdminProfilePage() {
  const { t } = useTranslation('admin');
  const { user, logout } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const updateProfile = useUpdateAdminProfileMutation();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [fullNameError, setFullNameError] = useState<string | undefined>(undefined);
  const [gender, setGender] = useState<string>(user?.gender || '');
  const [deleteOpen, setDeleteOpen] = useState(false);

  const pwSchema = z
    .object({
      currentPassword: z.string().min(1, t('profile.validationCurrentPw')),
      newPassword: z
        .string()
        .refine(isStrongPassword, t('validation.passwordWeak', { ns: 'auth' })),
      confirmPassword: z.string().min(1, t('profile.validationConfirmPw')),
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

  const pwMutation = useMutation({
    mutationFn: (values: PwValues) => adminApi.changePassword(values),
    onSuccess: () => {
      resetPwForm();
      pushToast({ tone: 'success', title: t('profile.passwordChanged') });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => adminApi.deleteAccount(),
    onSuccess: async () => {
      setDeleteOpen(false);
      await logout();
      navigate('/', { replace: true });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const handleSaveProfile = async () => {
    const cleanName = fullName.trim();
    if (cleanName.length < 2) {
      setFullNameError(t('profile.validationName'));
      return;
    }
    setFullNameError(undefined);
    try {
      await updateProfile.mutateAsync({
        fullName: cleanName,
        gender: gender === 'Male' || gender === 'Female' ? gender : null,
      });
      pushToast({ tone: 'success', title: t('profile.savedToast') });
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
            {t('profile.title')}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('profile.subtitle')}</p>
        </div>
        <Chip variant="teal" size="sm">
          {t('profile.roleBadge')}
        </Chip>
      </div>

      {/* Account Details */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-[var(--text)]">
            {t('profile.accountSection')}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={t('profile.fullNameLabel')}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (fullNameError) setFullNameError(undefined);
            }}
            error={fullNameError}
          />
          <Input label={t('profile.emailLabel')} value={user?.email || ''} disabled dir="ltr" />
        </div>

        <Select
          label={t('profile.genderLabel')}
          value={gender}
          onChange={(e) => setGender(e.target.value)}
          options={[
            { value: '', label: t('profile.genderOptions.unset') },
            { value: 'Male', label: t('profile.genderOptions.Male') },
            { value: 'Female', label: t('profile.genderOptions.Female') },
          ]}
        />

        <div className="flex justify-end">
          <Button
            onClick={() => void handleSaveProfile()}
            loading={updateProfile.isPending}
            leftIcon={<Check className="h-4 w-4" aria-hidden="true" />}
          >
            {t('profile.saveProfile')}
          </Button>
        </div>
      </Card>

      {/* Preferences */}
      <Card padding="lg" className="space-y-4">
        <h2 className="text-lg font-extrabold text-[var(--text)]">
          {t('profile.preferencesSection')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {t('profile.languageLabel')}
            </span>
            <div>
              <LanguageToggle variant="surface" />
            </div>
          </div>
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {t('profile.themeLabel')}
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
            {t('profile.securitySection')}
          </h2>
        </div>

        <form onSubmit={handleSubmit((v) => pwMutation.mutate(v))} className="space-y-4">
          <Input
            label={t('profile.currentPassword')}
            type="password"
            error={pwErrors.currentPassword?.message}
            {...register('currentPassword')}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={t('profile.newPassword')}
              type="password"
              error={pwErrors.newPassword?.message}
              {...register('newPassword')}
            />
            <Input
              label={t('profile.confirmPassword')}
              type="password"
              error={pwErrors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
          </div>
          <PasswordChecklist password={watchedNewPassword} />
          <div className="flex justify-end">
            <Button type="submit" loading={pwMutation.isPending}>
              {t('profile.changePassword')}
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
          <h2 className="text-lg font-extrabold">{t('profile.dangerSection')}</h2>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">{t('profile.dangerDesc')}</p>
        <div>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            {t('profile.deleteAccount')}
          </Button>
        </div>
      </Card>

      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        loading={deleteMutation.isPending}
        title={t('profile.deleteConfirmTitle')}
        description={t('profile.deleteConfirmDesc')}
        confirmLabel={t('profile.deleteAccount')}
        onConfirm={() => deleteMutation.mutate()}
      />
    </div>
  );
}
