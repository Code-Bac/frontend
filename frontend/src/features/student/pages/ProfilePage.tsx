import { useEffect, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Copy, GraduationCap, KeyRound, Lock, ShieldAlert, User } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import { LanguageToggle } from '../../../components/layout/LanguageToggle';
import { ThemeSelector } from '../../../components/layout/ThemeToggle';
import {
  Button,
  Card,
  Chip,
  ClayAvatar,
  ConfirmModal,
  ErrorState,
  Input,
  Select,
  Skeleton,
  Switch,
} from '../../../components/ui';
import {
  isSoftClayAvatarKey,
  SOFT_CLAY_FEMALE_KEYS,
  SOFT_CLAY_MALE_KEYS,
  type SoftClayAvatarKey,
} from '../../../components/ui/softClayAvatars';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { cn } from '../../../lib/utils/cn';
import { copyTextToClipboard } from '../../../lib/utils/format';
import { isStrongPassword } from '../../../lib/validation/password';
import { PasswordChecklist } from '../../auth/components/PasswordChecklist';
import { studentApi } from '../api/studentApi';
import egyptLocations from '../data/egyptLocations.json';
import { useLinkingCodeQuery, useUpdateProfileMutation } from '../hooks/useStudentQueries';
import { STUDENT_GRADES } from '../utils/gradeScope';

type LocationOption = { id: string; ar: string; en: string };
const DEFAULT_MALE_AVATAR: SoftClayAvatarKey = 'male-1';
const DEFAULT_FEMALE_AVATAR: SoftClayAvatarKey = 'female-2';

export function ProfilePage() {
  const { t, i18n } = useTranslation('student');
  const isAr = i18n.language.startsWith('ar');
  const { user, logout } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const linkingQuery = useLinkingCodeQuery();
  const updateProfile = useUpdateProfileMutation();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [fullNameError, setFullNameError] = useState<string | undefined>(undefined);
  const [gender, setGender] = useState<string>(user?.gender || '');
  const [avatarKey, setAvatarKey] = useState<SoftClayAvatarKey>(() => {
    if (isSoftClayAvatarKey(user?.avatarKey)) return user.avatarKey;
    return user?.gender === 'Female' ? DEFAULT_FEMALE_AVATAR : DEFAULT_MALE_AVATAR;
  });
  const [governorateId, setGovernorateId] = useState(user?.governorateId || '');
  const [cityId, setCityId] = useState(user?.cityId || '');
  const [schoolName, setSchoolName] = useState(user?.schoolName || '');
  const [grade, setGrade] = useState(user?.grade || '');
  const [studyType, setStudyType] = useState<'' | 'General' | 'Azhar'>(user?.studyType || '');
  const [copied, setCopied] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const governorates = egyptLocations.governorates as LocationOption[];
  const cities = (egyptLocations.cities as (LocationOption & { governorateId: string })[]).filter(
    (city) => city.governorateId === governorateId,
  );
  const avatarOptions: readonly SoftClayAvatarKey[] =
    gender === 'Female' ? SOFT_CLAY_FEMALE_KEYS : SOFT_CLAY_MALE_KEYS;
  const selectedAvatar: SoftClayAvatarKey = avatarOptions.includes(avatarKey)
    ? avatarKey
    : gender === 'Female'
      ? DEFAULT_FEMALE_AVATAR
      : DEFAULT_MALE_AVATAR;
  const displayLoc = (option: LocationOption) => (isAr ? option.ar : option.en);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const pwSchema = z
    .object({
      currentPassword: z.string().min(1, t('profile.validation.currentPasswordRequired')),
      newPassword: z
        .string()
        .refine(isStrongPassword, t('validation.passwordWeak', { ns: 'auth' })),
      confirmPassword: z.string().min(1, t('profile.validation.confirmPasswordRequired')),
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
    mutationFn: (values: PwValues) => studentApi.changePassword(values),
    onSuccess: () => {
      resetPwForm();
      pushToast({ tone: 'success', title: t('profile.passwordChanged') });
    },
    onError: (err) => {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => studentApi.deleteAccount(),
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
      setFullNameError(t('profile.validation.fullNameRequired'));
      return;
    }
    setFullNameError(undefined);
    try {
      await updateProfile.mutateAsync({
        fullName: cleanName,
        gender: gender === 'Male' || gender === 'Female' ? gender : null,
        avatarKey: selectedAvatar,
        governorateId,
        cityId,
        schoolName: schoolName.trim(),
        grade,
        studyType: studyType === 'General' || studyType === 'Azhar' ? studyType : null,
      });
      pushToast({ tone: 'success', title: t('profile.savedToast') });
    } catch (err) {
      pushToast({ tone: 'danger', title: getApiErrorMessage(err) });
    }
  };

  const handleCopyCode = async () => {
    const code = linkingQuery.data?.code;
    if (!code) return;
    const ok = await copyTextToClipboard(code);
    if (!ok) return;
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  if (linkingQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton variant="card" />
        <Skeleton variant="card" />
      </div>
    );
  }

  if (linkingQuery.isError) {
    return <ErrorState onRetry={() => void linkingQuery.refetch()} />;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
          {t('profile.title')}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">{t('profile.subtitle')}</p>
      </div>

      {/* Account Info */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2">
          <User className="h-5 w-5 text-[var(--brand-teal)]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-[var(--text)]">{t('profile.accountTitle')}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={t('profile.fullNameLabel')}
            value={fullName}
            error={fullNameError}
            onChange={(e) => {
              setFullName(e.target.value);
              if (fullNameError) setFullNameError(undefined);
            }}
          />
          <Input label={t('profile.emailLabel')} value={user?.email || ''} readOnly disabled />
        </div>

        <Select
          label={t('profile.genderLabel')}
          value={gender}
          onChange={(e) => {
            const next = e.target.value;
            setGender(next);
            if (
              next === 'Female' &&
              !(SOFT_CLAY_FEMALE_KEYS as readonly SoftClayAvatarKey[]).includes(avatarKey)
            ) {
              setAvatarKey(DEFAULT_FEMALE_AVATAR);
            } else if (
              next !== 'Female' &&
              !(SOFT_CLAY_MALE_KEYS as readonly SoftClayAvatarKey[]).includes(avatarKey)
            ) {
              setAvatarKey(DEFAULT_MALE_AVATAR);
            }
          }}
          options={[
            { value: '', label: t('profile.genderOptions.none') },
            { value: 'Male', label: t('profile.genderOptions.Male') },
            { value: 'Female', label: t('profile.genderOptions.Female') },
          ]}
        />

        {/* Avatar Picker */}
        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[var(--text)]">
                {t('profile.avatarTitle')}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">{t('profile.avatarDesc')}</p>
            </div>
            <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[var(--border)] bg-[var(--ice-halo-surface)] p-0.5">
              <ClayAvatar avatarKey={selectedAvatar} className="h-full w-full" />
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
            {avatarOptions.map((option, index) => (
              <button
                key={option}
                type="button"
                aria-label={t('welcome.avatarOption', { index: index + 1 })}
                aria-pressed={selectedAvatar === option}
                onClick={() => setAvatarKey(option)}
                className={cn(
                  'relative flex flex-col items-center justify-center rounded-2xl border-2 p-2 transition cursor-pointer',
                  selectedAvatar === option
                    ? 'border-[var(--brand-teal)] bg-[var(--ice-halo-surface)] shadow-sm'
                    : 'border-transparent bg-[var(--surface-subtle)] hover:border-[var(--border)]',
                )}
              >
                {selectedAvatar === option && (
                  <Check className="absolute end-1.5 top-1.5 h-3.5 w-3.5 text-[var(--brand-teal)]" />
                )}
                <ClayAvatar avatarKey={option} className="h-12 w-12" />
              </button>
            ))}
          </div>
        </div>

        {/* Academic & School Details */}
        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-extrabold text-[var(--text)]">
                {t('profile.academicTitle')}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">{t('profile.academicDesc')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label={t('profile.governorateLabel')}
              value={governorateId}
              onChange={(e) => {
                setGovernorateId(e.target.value);
                setCityId('');
              }}
              options={[
                { value: '', label: t('profile.selectGovernorate') },
                ...governorates.map((g) => ({ value: g.id, label: displayLoc(g) })),
              ]}
            />
            <Select
              label={t('profile.cityLabel')}
              value={cityId}
              disabled={!governorateId}
              onChange={(e) => setCityId(e.target.value)}
              options={[
                { value: '', label: t('profile.selectCity') },
                ...cities.map((c) => ({ value: c.id, label: displayLoc(c) })),
              ]}
            />
          </div>

          <Input
            label={t('profile.schoolLabel')}
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label={t('profile.gradeLabel')}
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              options={[
                ...(grade ? [] : [{ value: '', label: t('profile.selectGrade') }]),
                ...STUDENT_GRADES.map((g, idx) => ({
                  value: g,
                  label: t(`welcome.gradeOptions.${idx}`),
                })),
              ]}
            />
            <Select
              label={t('profile.studyTypeLabel')}
              value={studyType}
              onChange={(e) =>
                setStudyType(
                  e.target.value === 'General' || e.target.value === 'Azhar' ? e.target.value : '',
                )
              }
              options={[
                { value: '', label: t('profile.genderOptions.none') },
                { value: 'General', label: t('profile.studyGeneral') },
                { value: 'Azhar', label: t('profile.studyAzhar') },
              ]}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button loading={updateProfile.isPending} onClick={handleSaveProfile}>
            {updateProfile.isPending ? t('common.saving') : t('common.save')}
          </Button>
        </div>
      </Card>

      {/* Preferences & Privacy */}
      <Card padding="lg" className="space-y-4">
        <h2 className="text-lg font-extrabold text-[var(--text)]">
          {t('profile.preferencesTitle')}
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm font-bold text-[var(--text)]">{t('profile.languageLabel')}</span>
          <LanguageToggle variant="surface" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm font-bold text-[var(--text)]">{t('profile.themeLabel')}</span>
          <ThemeSelector />
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-4">
          <Switch
            label={t('profile.leaderboardOptIn')}
            checked={Boolean(user?.leaderboardOptIn)}
            loading={updateProfile.isPending}
            onCheckedChange={(checked) =>
              updateProfile.mutate(
                { leaderboardOptIn: checked },
                {
                  onError: (err) => pushToast({ tone: 'danger', title: getApiErrorMessage(err) }),
                },
              )
            }
          />
        </div>
      </Card>

      {/* Parent Linking Code */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-[var(--brand-teal)]" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-[var(--text)]">
              {t('profile.linkingTitle')}
            </h2>
          </div>
          <Chip variant={linkingQuery.data?.used ? 'success' : 'neutral'} size="sm">
            {linkingQuery.data?.used
              ? t('profile.linkedParentUsed')
              : t('profile.linkedParentPending')}
          </Chip>
        </div>

        <p className="text-xs text-[var(--text-secondary)]">{t('profile.linkingDesc')}</p>

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5">
          <span className="font-mono text-lg font-extrabold text-[var(--text)]" dir="ltr">
            {linkingQuery.data?.code ?? 'CB-0000-EG'}
          </span>
          <Button size="sm" variant="secondary" onClick={handleCopyCode}>
            {copied ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{copied ? t('common.copied') : t('common.copy')}</span>
          </Button>
        </div>
      </Card>

      {/* Change Password */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-[var(--brand-teal)]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold text-[var(--text)]">
            {t('profile.passwordTitle')}
          </h2>
        </div>

        <form
          onSubmit={handleSubmit((vals) => pwMutation.mutate(vals))}
          noValidate
          className="space-y-4"
        >
          <Input
            label={t('profile.currentPassword')}
            showPasswordToggle
            error={pwErrors.currentPassword?.message}
            {...register('currentPassword')}
          />

          <Input
            label={t('profile.newPassword')}
            showPasswordToggle
            error={pwErrors.newPassword?.message}
            {...register('newPassword')}
          />

          <PasswordChecklist password={watchedNewPassword || ''} />

          <Input
            label={t('profile.confirmPassword')}
            showPasswordToggle
            error={pwErrors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <div className="flex justify-end">
            <Button type="submit" loading={pwMutation.isPending}>
              {t('profile.changePasswordBtn')}
            </Button>
          </div>
        </form>
      </Card>

      {/* Danger Zone */}
      <Card
        padding="lg"
        className="space-y-3 border border-[var(--danger-border)] bg-[var(--danger-surface)]/25"
      >
        <div className="flex items-center gap-2 text-[var(--danger-ink)]">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-lg font-extrabold">{t('profile.dangerTitle')}</h2>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">{t('profile.dangerDesc')}</p>
        <div>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            {t('profile.deleteBtn')}
          </Button>
        </div>
      </Card>

      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
        loading={deleteMutation.isPending}
        tone="danger"
        title={t('profile.deleteConfirmTitle')}
        description={t('profile.deleteConfirmDesc')}
        confirmLabel={t('profile.deleteBtn')}
      />
    </div>
  );
}
