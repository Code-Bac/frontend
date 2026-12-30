import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils/cn';

type DayKey = 'sat' | 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri';

interface WeeklyActivityDay {
  key: DayKey;
  minutes: number;
  heightPct: number;
}

const WEEKLY_ACTIVITY: WeeklyActivityDay[] = [
  { key: 'sat', minutes: 35, heightPct: 60 },
  { key: 'sun', minutes: 45, heightPct: 76 },
  { key: 'mon', minutes: 30, heightPct: 52 },
  { key: 'tue', minutes: 50, heightPct: 86 },
  { key: 'wed', minutes: 25, heightPct: 44 },
  { key: 'thu', minutes: 55, heightPct: 96 },
  { key: 'fri', minutes: 40, heightPct: 68 },
];

const DEMO_LINK_CODES = ['CB-4829-EG', 'CB-7104-EG', 'CB-2951-EG'] as const;

export function ParentBentoSection() {
  const { t, i18n } = useTranslation('landing');
  const isAr = i18n.language.toLowerCase().startsWith('ar');

  const [selectedDay, setSelectedDay] = useState<DayKey>('thu');
  const [codeIdx, setCodeIdx] = useState(0);
  const [justGenerated, setJustGenerated] = useState(false);
  const tickTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tickTimerRef.current !== null) {
        window.clearTimeout(tickTimerRef.current);
      }
    };
  }, []);

  const handleGenerateCode = () => {
    setCodeIdx((prev) => (prev + 1) % DEMO_LINK_CODES.length);
    setJustGenerated(true);
    if (tickTimerRef.current !== null) {
      window.clearTimeout(tickTimerRef.current);
    }
    tickTimerRef.current = window.setTimeout(() => {
      setJustGenerated(false);
      tickTimerRef.current = null;
    }, 1500);
  };

  const activeDayItem =
    WEEKLY_ACTIVITY.find((d) => d.key === selectedDay) ?? WEEKLY_ACTIVITY[5]!;

  const activeDaySummary = t('parentBento.daySummary', {
    day: t(`parentBento.days.${activeDayItem.key}.full`),
    minutes: activeDayItem.minutes,
    lessons: t(`parentBento.days.${activeDayItem.key}.lessons`),
  });

  const linkSteps = t('parentBento.linkCard.steps', {
    returnObjects: true,
  }) as string[];

  const currentDemoCode = DEMO_LINK_CODES[codeIdx] ?? DEMO_LINK_CODES[0];

  return (
    <section
      id="parent-portal"
      aria-labelledby="parent-bento-heading"
      className="cv-auto cv-auto--tall border-t border-[var(--border-subtle)] bg-[var(--surface-card-glass)] px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-12">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#B6E0E9] bg-[#DFF3F7] px-3.5 py-1.5 text-xs font-bold text-[#273E41] dark:border-[#254952] dark:bg-[#122529] dark:text-[#DFF3F7]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('parentBento.badge')}</span>
          </span>
          <h2
            id="parent-bento-heading"
            className={cn(
              'mb-3 text-3xl font-extrabold text-[var(--text)] sm:text-4xl',
              !isAr && 'tracking-tight',
            )}
          >
            {t('parentBento.title')}
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {t('parentBento.subtitle')}
          </p>
        </div>

        {/* 12-Column Bento Grid */}
        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-12">
          {/* Tile 1: Read-Only KPIs & Interactive Weekly Chart */}
          <div className="flex min-w-0 flex-col justify-between gap-6 rounded-3xl border border-[var(--border-subtle)] bg-white p-4 shadow-bento dark:bg-[#131F21] sm:p-7 lg:col-span-8">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-extrabold text-[var(--text)] sm:text-xl">
                {t('parentBento.cardTitle')}
              </h3>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 text-xs font-bold text-[var(--text-secondary)]">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--brand-teal)]" aria-hidden="true" />
                <span>{t('parentBento.readOnlyBadge')}</span>
              </span>
            </div>

            {/* Top Metric Trio */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    dir="ltr"
                    className="inline-block [unicode-bidi:isolate] font-mono text-2xl font-extrabold tabular-nums text-[var(--text)]"
                  >
                    {t('parentBento.metrics.lessons.value')}
                  </span>
                </div>
                <p className="mt-1 text-xs font-bold text-[var(--text-secondary)]">
                  {t('parentBento.metrics.lessons.label')}
                </p>
                <div
                  aria-hidden="true"
                  className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]"
                >
                  <div className="h-full w-[68%] rounded-full bg-[#273E41] dark:bg-[#6EE7B7]" />
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    dir="ltr"
                    className="inline-block [unicode-bidi:isolate] font-mono text-2xl font-extrabold tabular-nums text-[var(--text)]"
                  >
                    {t('parentBento.metrics.quiz.value')}
                  </span>
                </div>
                <p className="mt-1 text-xs font-bold text-[var(--text-secondary)]">
                  {t('parentBento.metrics.quiz.label')}
                </p>
                <div
                  aria-hidden="true"
                  className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]"
                >
                  <div className="h-full w-[82%] rounded-full bg-[#273E41] dark:bg-[#6EE7B7]" />
                </div>
              </div>

              <div className="rounded-2xl border border-[#E9D574] bg-[#FFF0A8]/55 p-4 dark:border-[#5C4D1E] dark:bg-[#272214]">
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    dir="ltr"
                    className="inline-block [unicode-bidi:isolate] font-mono text-2xl font-extrabold tabular-nums text-[#854D0E] dark:text-[#FDE68A]"
                  >
                    {t('parentBento.metrics.loops.value')}
                  </span>
                </div>
                <p className="mt-1 text-xs font-bold text-[#6E4511] dark:text-[#E8DBAA]">
                  {t('parentBento.metrics.loops.label')}
                </p>
                <div
                  aria-hidden="true"
                  className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E9D574]/55 dark:bg-white/10"
                >
                  <div className="h-full w-[45%] rounded-full bg-[#D97706] dark:bg-[#FBBF24]" />
                </div>
              </div>
            </div>

            {/* Interactive 7-Day Activity Bar Chart */}
            <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[var(--text)] sm:text-sm">
                  {t('parentBento.chartTitle')}
                </span>
                <span
                  aria-live="polite"
                  className="inline-flex items-center rounded-full border border-[#B6E0E9] bg-[#DFF3F7] px-3 py-1 text-xs font-bold text-[#273E41] dark:border-[#254952] dark:bg-[#122529] dark:text-[#DFF3F7]"
                >
                  {activeDaySummary}
                </span>
              </div>

              <div className="overflow-x-auto pb-0.5">
                <div
                  role="group"
                  aria-label={t('parentBento.chartAria')}
                  className="grid min-w-[290px] grid-cols-7 gap-1 sm:gap-3"
                >
                  {WEEKLY_ACTIVITY.map((item) => {
                    const isSelected = item.key === selectedDay;
                    const shortLabel = t(`parentBento.days.${item.key}.short`);
                    const fullSummary = t('parentBento.daySummary', {
                      day: t(`parentBento.days.${item.key}.full`),
                      minutes: item.minutes,
                      lessons: t(`parentBento.days.${item.key}.lessons`),
                    });

                    return (
                      <button
                        key={item.key}
                        type="button"
                        aria-pressed={isSelected}
                        aria-label={fullSummary}
                        onClick={() => setSelectedDay(item.key)}
                        onMouseEnter={() => setSelectedDay(item.key)}
                        className={cn(
                          'group flex min-h-[132px] min-w-0 cursor-pointer flex-col items-center justify-end gap-2 rounded-2xl px-0.5 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] sm:px-1',
                          isSelected
                            ? 'bg-white shadow-sm dark:bg-[#131F21]'
                            : 'hover:bg-white/60 dark:hover:bg-[#131F21]/60',
                        )}
                      >
                        <span
                          className={cn(
                            'inline-flex items-baseline gap-0.5 text-[10px] font-bold transition-colors sm:text-[11px]',
                            isSelected
                              ? 'text-[#273E41] dark:text-[#6EE7B7]'
                              : 'text-[var(--text-muted)]',
                          )}
                        >
                          <span
                            dir="ltr"
                            className="inline-block [unicode-bidi:isolate] font-mono tabular-nums"
                          >
                            {item.minutes}
                          </span>
                          <span className={cn(!isAr && 'font-mono')}>
                            {t('parentBento.minutesShort')}
                          </span>
                        </span>
                        <div className="flex h-20 w-full max-w-[36px] items-end justify-center sm:max-w-[40px]">
                          <span
                            aria-hidden="true"
                            style={{ height: `${item.heightPct}%` }}
                            className={cn(
                              'block w-full rounded-t-xl transition-colors duration-200',
                              isSelected
                                ? 'bg-[#273E41] dark:bg-[#6EE7B7]'
                                : 'bg-[#C4CFCE] group-hover:bg-[#706155]/70 dark:bg-[#273E41] dark:group-hover:bg-[#3A5F63]',
                            )}
                          />
                        </div>
                        <span
                          className={cn(
                            'whitespace-nowrap text-[10px] leading-none sm:text-xs',
                            isSelected
                              ? 'font-extrabold text-[var(--text)]'
                              : 'font-semibold text-[var(--text-secondary)]',
                          )}
                        >
                          {shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Actionable Insight Alert Banner & Micro-Caption */}
            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#E9D574] bg-[#FFF0A8] px-4 py-3 text-xs font-bold text-[#4A3B12] dark:border-[#5C4D1E] dark:bg-[#272214] dark:text-[#FFF0A8] sm:items-center sm:text-sm">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#92400E] dark:text-[#FDE68A] sm:mt-0"
                  aria-hidden="true"
                />
                <span>{t('parentBento.insight')}</span>
              </div>
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                {t('parentBento.disclaimer')}
              </p>
            </div>
          </div>

          {/* Tile 2: Privacy & Interactive Link-Code Card */}
          <div className="flex flex-col gap-4 md:gap-5 lg:col-span-4">
            {/* Top Sub-Tile: Dark Bezel One-Time Linking Code */}
            <div className="flex flex-1 flex-col justify-between gap-4 rounded-3xl border border-white/10 bg-[#020101] p-5 text-[#EFF4F8] shadow-bezel sm:p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#273E41] text-[#D6F5E3]">
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="text-base font-extrabold text-white sm:text-lg">
                    {t('parentBento.linkCard.title')}
                  </h3>
                </div>

                {/* Interactive Linking Code Box */}
                <div className="rounded-2xl border border-white/12 bg-white/6 p-3.5 text-center">
                  <span className="mb-1 block text-[11px] font-semibold text-[#C4CFCE]">
                    {t('parentBento.linkCard.codeLabel')}
                  </span>
                  <span
                    dir="ltr"
                    data-testid="parent-demo-code"
                    className="inline-block [unicode-bidi:isolate] font-mono text-xl font-extrabold tracking-widest text-[#D6F5E3] sm:text-2xl"
                  >
                    {currentDemoCode}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleGenerateCode}
                  className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#EFF4F8] px-4 py-2 text-xs font-extrabold text-[#020101] transition-colors hover:bg-[#DFF3F7] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFF3F7] sm:text-sm"
                >
                  {justGenerated ? (
                    <>
                      <Check className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                      <span>{t('parentBento.linkCard.generatedFeedback')}</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      <span>{t('parentBento.linkCard.generateBtn')}</span>
                    </>
                  )}
                </button>
              </div>

              {/* 3 Numbered Micro-Steps */}
              <ol className="space-y-2 border-t border-white/10 pt-4">
                {(Array.isArray(linkSteps) ? linkSteps : []).map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-[#C4CFCE]">
                    <span
                      dir="ltr"
                      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/12 font-mono text-[11px] font-bold text-[#DFF3F7]"
                    >
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Bottom Sub-Tile: Success Mint Privacy Guarantee */}
            <div className="rounded-3xl border border-[#9EE2BD] bg-[#D6F5E3] p-5 shadow-bento dark:border-[#224B42] dark:bg-[#112426] sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-[#14532D] dark:bg-white/10 dark:text-[#6EE7B7]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-extrabold text-[#14532D] dark:text-[#A7F3D0]">
                    {t('parentBento.privacyCard.title')}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#1B4332] dark:text-[#D1FAE5] sm:text-sm">
                    {t('parentBento.privacyCard.body')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

