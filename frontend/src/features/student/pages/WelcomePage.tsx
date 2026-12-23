import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  GraduationCap,
  MapPin,
  School,
  UserRound,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { Codo } from '../../../components/codo';
import { Button, Card, ClayAvatar, Input, Select } from '../../../components/ui';
import {
  isSoftClayAvatarKey,
  SOFT_CLAY_FEMALE_KEYS,
  SOFT_CLAY_MALE_KEYS,
  type SoftClayAvatarKey,
} from '../../../components/ui/softClayAvatars';
import { cn } from '../../../lib/utils/cn';
import { copyTextToClipboard } from '../../../lib/utils/format';
import egyptLocations from '../data/egyptLocations.json';
import { useLinkingCodeQuery, useUpdateProfileMutation } from '../hooks/useStudentQueries';
import { STUDENT_GRADES } from '../utils/gradeScope';

type StudyType = 'General' | 'Azhar';
type LocationOption = { id: string; ar: string; en: string };

const steps = [1, 2, 3, 4] as const;
const DEFAULT_MALE_AVATAR: SoftClayAvatarKey = 'male-1';
const DEFAULT_FEMALE_AVATAR: SoftClayAvatarKey = 'female-2';

export function WelcomePage() {
  const { t, i18n } = useTranslation('student');
  const { user } = useAuth();
  const navigate = useNavigate();
  const updateProfile = useUpdateProfileMutation();
  const linkingCodeQuery = useLinkingCodeQuery();
  const isAr = i18n.language.startsWith('ar');
  const [step, setStep] = useState<(typeof steps)[number]>(1);
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [gender, setGender] = useState<'Male' | 'Female' | ''>(
    user?.gender === 'Male' || user?.gender === 'Female' ? user.gender : '',
  );
  const [avatarKey, setAvatarKey] = useState<SoftClayAvatarKey>(() => {
    if (isSoftClayAvatarKey(user?.avatarKey)) return user.avatarKey;
    return user?.gender === 'Female' ? DEFAULT_FEMALE_AVATAR : DEFAULT_MALE_AVATAR;
  });
  const [governorateId, setGovernorateId] = useState(user?.governorateId ?? '');
  const [cityId, setCityId] = useState(user?.cityId ?? '');
  const [schoolName, setSchoolName] = useState(user?.schoolName ?? '');
  const [grade, setGrade] = useState(user?.grade ?? '');
  const [studyType, setStudyType] = useState<StudyType | ''>(user?.studyType ?? '');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [saveError, setSaveError] = useState('');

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
  const displayLocation = (option: LocationOption) => (isAr ? option.ar : option.en);
  const invitationCode = linkingCodeQuery.data?.code;

  const handleCopyCode = async () => {
    if (!invitationCode) return;
    const didCopy = await copyTextToClipboard(invitationCode);
    if (didCopy) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const continueStep = () => {
    setError('');
    if (step === 1 && (fullName.trim().length < 2 || !gender)) {
      setError(t('welcome.validationBasics'));
      return;
    }
    if (step === 2 && (!governorateId || !cityId || !schoolName.trim())) {
      setError(t('welcome.validationLocation'));
      return;
    }
    if (step === 3 && (!grade || !studyType)) {
      setError(t('welcome.validationStudy'));
      return;
    }
    if (step < 4) setStep((current) => (current + 1) as (typeof steps)[number]);
  };

  const finishSetup = async () => {
    setSaveError('');
    try {
      await updateProfile.mutateAsync({
        fullName: fullName.trim(),
        gender: gender || null,
        avatarKey: selectedAvatar,
        governorateId,
        cityId,
        schoolName: schoolName.trim(),
        grade,
        studyType: studyType as StudyType,
      });
      navigate('/app/dashboard', { replace: true });
    } catch {
      setSaveError(t('welcome.saveError'));
    }
  };

  const isLastStep = step === 4;
  const BackIcon = isAr ? ArrowRight : ArrowLeft;
  const ForwardIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <main
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-dvh bg-[var(--bg)] px-4 py-6 text-[var(--text)] sm:px-8 sm:py-8"
    >
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="ambient-orb absolute -start-24 -top-24 h-72 w-72 rounded-full bg-[var(--ice-halo)]" />
        <div className="ambient-orb absolute -end-24 bottom-0 h-64 w-64 rounded-full bg-[var(--lavender-card)]" />
      </div>
      <div className="relative mx-auto w-full max-w-[560px] space-y-5">
        <header className="flex flex-col-reverse items-center gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2 text-center sm:text-start">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-teal-subtle)] bg-[var(--ice-halo-surface)] px-3 py-1 text-xs font-extrabold text-[var(--ice-halo-ink)]">
              {t('codo.welcomeBadge')}
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t('welcome.title')}
            </h1>
            <p className="text-sm leading-6 text-[var(--text-secondary)]">
              {t('welcome.subtitle')}
            </p>
          </div>
          <Codo
            size="lg"
            mood={isLastStep ? 'cheer' : 'wave'}
            showGlyphs
            interactive
            label={t('codo.altLabel')}
          />
        </header>

        <Card variant="subtle" padding="sm" className="flex items-center justify-between gap-4">
          <div className="min-w-0 text-end">
            <p className="truncate text-sm font-semibold">
              {t('welcome.accountName', { name: user?.fullName ?? fullName })}
            </p>
            <p dir="ltr" className="truncate text-start text-sm text-[var(--text-secondary)]">
              {user?.email}
            </p>
          </div>
          <ClayAvatar
            avatarKey={selectedAvatar}
            className="h-11 w-11 rounded-full border border-[var(--border)] bg-[var(--ice-halo-surface)] p-0.5"
          />
        </Card>

        <div aria-label={t('welcome.progressLabel')} className="flex items-start">
          {steps.map((n, index) => (
            <div key={n} className="flex flex-1 flex-col items-center">
              <div className="flex w-full items-center">
                {index > 0 && (
                  <span
                    className={cn(
                      'h-1 flex-1',
                      n <= step ? 'bg-[var(--brand-teal)]' : 'bg-[var(--border-subtle)]',
                    )}
                  />
                )}
                <div
                  className={cn(
                    'grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold',
                    n < step
                      ? 'bg-[var(--success-surface)] text-[var(--success-ink)]'
                      : n === step
                        ? 'bg-[var(--primary)] text-[var(--primary-fg)] ring-4 ring-[var(--ice-halo-surface)]'
                        : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]',
                  )}
                >
                  {n < step ? <Check className="h-4 w-4" /> : n}
                </div>
                {index < steps.length - 1 && (
                  <span
                    className={cn(
                      'h-1 flex-1',
                      n < step ? 'bg-[var(--brand-teal)]' : 'bg-[var(--border-subtle)]',
                    )}
                  />
                )}
              </div>
              <span className="mt-2 text-[10px] text-[var(--text-muted)]">
                {t(`welcome.step${n}Short`)}
              </span>
            </div>
          ))}
        </div>

        <h2 className="text-end text-base font-bold">{t(`welcome.step${step}Title`)}</h2>

        <Card padding="md" className="space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <Input
                label={t('welcome.fullName')}
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                startIcon={<UserRound className="h-4 w-4" />}
              />
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t('welcome.gender')}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {(['Female', 'Male'] as const).map((value) => {
                    const previewAvatar =
                      value === 'Female' ? DEFAULT_FEMALE_AVATAR : DEFAULT_MALE_AVATAR;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={gender === value}
                        onClick={() => {
                          if (gender !== value) {
                            setGender(value);
                            setAvatarKey(previewAvatar);
                          }
                        }}
                        className={cn(
                          'group rounded-[24px] border p-3 text-center transition cursor-pointer',
                          gender === value
                            ? 'border-[var(--brand-teal)] bg-[var(--ice-halo-surface)] ring-2 ring-[var(--border-teal-subtle)]'
                            : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:border-[var(--brand-teal)]',
                        )}
                      >
                        <ClayAvatar
                          avatarKey={previewAvatar}
                          className="mx-auto h-20 w-20 transition-transform duration-200 group-hover:scale-105"
                        />
                        <span className="mt-1 block text-sm font-semibold">
                          {t(`welcome.gender${value}`)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              {gender && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t('welcome.avatar')}
                  </p>
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                    {avatarOptions.map((option, index) => (
                      <button
                        key={option}
                        type="button"
                        aria-label={t('welcome.avatarOption', { index: index + 1 })}
                        aria-pressed={selectedAvatar === option}
                        onClick={() => setAvatarKey(option)}
                        className={cn(
                          'group relative flex min-w-0 flex-col items-center justify-center rounded-2xl border-2 px-2 py-3 text-center transition cursor-pointer',
                          selectedAvatar === option
                            ? 'border-[var(--brand-teal)] bg-[var(--ice-halo-surface)] shadow-sm'
                            : 'border-transparent bg-[var(--surface-subtle)] hover:border-[var(--border)]',
                        )}
                      >
                        {selectedAvatar === option && (
                          <Check className="absolute end-2 top-2 h-3.5 w-3.5 text-[var(--brand-teal)]" />
                        )}
                        <ClayAvatar
                          avatarKey={option}
                          className="h-16 w-16 transition-transform duration-200 group-hover:scale-105"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <Select
                label={t('welcome.governorate')}
                value={governorateId}
                onChange={(event) => {
                  setGovernorateId(event.target.value);
                  setCityId('');
                }}
                placeholder={t('welcome.chooseGovernorate')}
                options={governorates.map((option) => ({
                  value: option.id,
                  label: displayLocation(option),
                }))}
              />
              <Select
                label={t('welcome.city')}
                value={cityId}
                onChange={(event) => setCityId(event.target.value)}
                disabled={!governorateId}
                placeholder={t('welcome.chooseCity')}
                options={cities.map((option) => ({
                  value: option.id,
                  label: displayLocation(option),
                }))}
              />
              <Input
                label={t('welcome.school')}
                value={schoolName}
                onChange={(event) => setSchoolName(event.target.value)}
                startIcon={<School className="h-4 w-4" />}
              />
              <p className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <MapPin className="h-4 w-4 text-[var(--brand-teal)]" />
                {t('welcome.locationHint')}
              </p>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <Select
                label={t('welcome.grade')}
                value={grade}
                onChange={(event) => setGrade(event.target.value)}
                placeholder={t('welcome.chooseGrade')}
                options={STUDENT_GRADES.map((value, index) => ({
                  value,
                  label: t(`welcome.gradeOptions.${index}`),
                }))}
              />
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                {t('welcome.studyType')}
              </p>
              <div className="grid grid-cols-2 gap-3">
                {(['General', 'Azhar'] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={studyType === value}
                    onClick={() => setStudyType(value)}
                    className={cn(
                      'rounded-[24px] border p-5 text-center transition',
                      studyType === value
                        ? 'border-[var(--brand-teal)] bg-[var(--ice-halo-surface)] ring-2 ring-[var(--border-teal-subtle)]'
                        : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:border-[var(--brand-teal)]',
                    )}
                  >
                    <span className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-full bg-[var(--ice-halo-surface)] text-[var(--brand-teal)]">
                      <GraduationCap className="h-5 w-5" />
                    </span>
                    <span className="block font-semibold">{t(`welcome.study${value}`)}</span>
                    <span className="text-xs text-[var(--text-secondary)]">
                      {t(`welcome.study${value}Caption`)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <p className="rounded-2xl border border-[var(--border-teal-subtle)] bg-[var(--ice-halo-surface)] px-3 py-3 text-sm leading-6 text-[var(--text-secondary)]">
                {t('welcome.parentCodeHint')}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 sm:p-4">
                <span
                  dir="ltr"
                  className="font-mono text-lg font-extrabold tracking-wider text-[var(--text)]"
                >
                  {linkingCodeQuery.isLoading
                    ? t('welcome.codeLoading')
                    : invitationCode || t('welcome.codeUnavailable')}
                </span>
                <Button
                  variant="secondary"
                  disabled={!invitationCode}
                  onClick={handleCopyCode}
                  leftIcon={copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                >
                  {copied ? t('welcome.copied') : t('welcome.copyCode')}
                </Button>
              </div>
            </div>
          )}

          {(error || saveError) && (
            <p role="alert" className="text-sm font-semibold text-[var(--danger-ink)]">
              {error || saveError}
            </p>
          )}
        </Card>

        <div className="flex flex-row-reverse gap-2">
          <Button
            fullWidth
            shimmer
            loading={isLastStep && updateProfile.isPending}
            onClick={isLastStep ? finishSetup : continueStep}
            variant="primary"
          >
            {isLastStep ? t('welcome.saveFinish') : t('welcome.nextStep')}
            <ForwardIcon className="h-4 w-4" />
          </Button>
          {step > 1 && (
            <Button
              variant="secondary"
              className="shrink-0"
              onClick={() => {
                setError('');
                setStep((current) => (current - 1) as (typeof steps)[number]);
              }}
            >
              <BackIcon className="h-4 w-4" />
              {t('welcome.prevStep')}
            </Button>
          )}
        </div>

        {isLastStep && (
          <Button variant="ghost" fullWidth loading={updateProfile.isPending} onClick={finishSetup}>
            {t('welcome.skipParent')}
          </Button>
        )}
      </div>
    </main>
  );
}
