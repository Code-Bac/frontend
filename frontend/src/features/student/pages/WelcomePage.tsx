import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, Copy, KeyRound, Rocket } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Chip, ErrorState, Skeleton } from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import { copyTextToClipboard } from '../../../lib/utils/format';
import { useLinkingCodeQuery, useSubjectsQuery } from '../hooks/useStudentQueries';

export function WelcomePage() {
  const { t, i18n } = useTranslation('student');
  const navigate = useNavigate();
  const isAr = i18n.language.startsWith('ar');

  const linkingQuery = useLinkingCodeQuery();
  const subjectsQuery = useSubjectsQuery();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const subjects = subjectsQuery.data ?? [];
  const activeSubjectId = selectedSubjectId || subjects[0]?.id || '';
  const selectedSubject = subjects.find((s) => s.id === activeSubjectId) ?? subjects[0];
  const firstLessonRoute = selectedSubject?.firstLessonId
    ? `/app/lessons/${selectedSubject.firstLessonId}`
    : '/app/curriculum';

  const handleCopyCode = async () => {
    const code = linkingQuery.data?.code;
    if (!code) return;
    const ok = await copyTextToClipboard(code);
    if (!ok) return;
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  if (linkingQuery.isLoading || subjectsQuery.isLoading) {
    return (
      <div className="space-y-6 py-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton variant="card" />
        <Skeleton variant="card" />
      </div>
    );
  }

  if (linkingQuery.isError || subjectsQuery.isError) {
    return (
      <ErrorState
        onRetry={() => {
          void linkingQuery.refetch();
          void subjectsQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-2">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <Chip variant="ice">{t('welcome.badge')}</Chip>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
            {t('welcome.title')}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('welcome.subtitle')}</p>
        </div>

        <Link
          to="/app/dashboard"
          className="text-xs font-bold text-[var(--brand-teal)] underline underline-offset-4 hover:text-[var(--text)]"
        >
          {t('welcome.skip')}
        </Link>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-3 gap-2">
        {[1, 2, 3].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setStep(n as 1 | 2 | 3)}
            className={cn(
              'cursor-pointer rounded-2xl border px-3 py-2 text-start text-xs font-bold transition-all',
              step === n
                ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]'
                : step > n
                  ? 'border-[var(--success-border)] bg-[var(--success-surface)] text-[var(--success-ink)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]',
            )}
          >
            {n === 1
              ? t('welcome.step1Title')
              : n === 2
                ? t('welcome.step2Title')
                : t('welcome.step3Title')}
          </button>
        ))}
      </div>

      {/* Step 1: Linking code */}
      {step === 1 && (
        <Card padding="lg" className="space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--lavender-surface)] text-[var(--lavender-ink)]">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-[var(--text)]">
                {t('welcome.step1Title')}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">{t('welcome.step1Explain')}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
            <div className="space-y-1">
              <span
                className="font-mono text-xl font-extrabold tracking-wider text-[var(--text)]"
                dir="ltr"
              >
                {linkingQuery.data?.code ?? 'CB-0000-EG'}
              </span>
              <div>
                <Chip variant={linkingQuery.data?.used ? 'success' : 'neutral'} size="sm">
                  {linkingQuery.data?.used ? t('welcome.codeUsed') : t('welcome.codeNotUsed')}
                </Chip>
              </div>
            </div>

            <Button variant="secondary" onClick={handleCopyCode}>
              {copied ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{copied ? t('common.copied') : t('common.copy')}</span>
            </Button>
          </div>

          <div className="flex justify-end">
            <Button onClick={() => setStep(2)}>
              <span>{t('welcome.nextStep')}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      )}

      {/* Step 2: Pick a textbook */}
      {step === 2 && (
        <Card padding="lg" className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-[var(--text)]">{t('welcome.step2Title')}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{t('welcome.step2Desc')}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {subjects.map((sub) => {
              const selected = sub.id === activeSubjectId;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubjectId(sub.id)}
                  className={cn(
                    'flex cursor-pointer flex-col justify-between gap-3 rounded-2xl border p-4 text-start transition-all',
                    selected
                      ? 'border-2 border-[var(--brand-teal)] bg-[var(--ice-halo-surface)] shadow-sm'
                      : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--brand-teal)]',
                  )}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <BookOpen className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
                      <Chip variant="neutral" size="sm">
                        {t('welcome.unitsCount', { count: sub.totalUnits })}
                      </Chip>
                    </div>
                    <h3 className="text-sm font-extrabold text-[var(--text)]">
                      {isAr ? sub.titleAr : sub.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {isAr ? sub.subtitleAr : sub.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3">
            <Button variant="ghost" onClick={() => setStep(1)}>
              {t('welcome.prevStep')}
            </Button>
            <Button onClick={() => setStep(3)}>
              <span>{t('welcome.nextStep')}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      )}

      {/* Step 3: Open first lesson */}
      {step === 3 && (
        <Card padding="lg" variant="lavender" className="space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface)] text-[var(--text)] shadow-sm">
              <Rocket className="h-6 w-6 text-[var(--brand-teal)]" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-[var(--text)]">
                {t('welcome.step3Title')}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {t('welcome.step3Desc', {
                  subject: selectedSubject
                    ? isAr
                      ? selectedSubject.titleAr
                      : selectedSubject.title
                    : t('welcome.fallbackSubject'),
                })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="ghost" onClick={() => setStep(2)}>
              {t('welcome.prevStep')}
            </Button>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => navigate('/app/dashboard')}>
                {t('welcome.skip')}
              </Button>
              <Button shimmer onClick={() => navigate(firstLessonRoute)}>
                <span>{t('welcome.openFirstLesson')}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
