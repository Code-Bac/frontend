import { memo, useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils/cn';
import {
  LANDING_ROADMAP_BY_YEAR,
  pickText,
  type LandingRoadmapStep,
  type RoadmapYearKey,
} from './landingData';

const ROADMAP_TONES: Record<
  LandingRoadmapStep['tone'],
  {
    card: string;
    badge: string;
    sub: string;
    pill: string;
    btn: string;
  }
> = {
  bezel: {
    card: 'bg-[var(--bezel)] text-[var(--text-on-bezel)] border-[var(--bezel-border)]',
    badge: 'bg-[var(--ice-halo)] text-[var(--vantablack)]',
    sub: 'text-[var(--text-muted-on-bezel)]',
    pill: 'bg-white/10 text-[var(--butter-pill)]',
    btn: 'bg-[var(--child-of-light)] hover:bg-[var(--ice-halo)] text-[var(--vantablack)]',
  },
  butter: {
    card: 'bg-[var(--butter-surface)] text-[var(--text)] border-[var(--butter-border)]',
    badge: 'bg-[var(--primary)] text-[var(--primary-fg)]',
    sub: 'text-[var(--text-secondary)]',
    pill: 'bg-[var(--surface)]/80 text-[var(--text)]',
    btn: 'bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-fg)]',
  },
  lavender: {
    card: 'bg-[var(--lavender-surface)] text-[var(--text)] border-[var(--lavender-border)]',
    badge: 'bg-[var(--surface)]/90 text-[var(--text)]',
    sub: 'text-[var(--text-secondary)]',
    pill: 'bg-[var(--surface)]/80 text-[var(--lavender-ink)]',
    btn: 'bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-fg)]',
  },
  teal: {
    card: 'bg-[var(--surface-teal)] text-[var(--text-on-bezel)] border-[var(--bezel-border)]',
    badge: 'bg-[var(--butter-pill)] text-[var(--vantablack)]',
    sub: 'text-[var(--text-muted-on-bezel)]',
    pill: 'bg-black/35 text-[var(--ice-halo)]',
    btn: 'bg-[var(--ice-halo)] hover:bg-[var(--butter-pill)] text-[var(--vantablack)]',
  },
};

const NODE_POSITIONS = ['20%', '40%', '60%', '80%'] as const;
const CHEVRON_POSITIONS = [
  { at: 0.1, left: '10%' },
  { at: 0.3, left: '30%' },
  { at: 0.5, left: '50%' },
  { at: 0.7, left: '70%' },
  { at: 0.9, left: '90%' },
] as const;

interface RoadmapCardProps {
  step: LandingRoadmapStep;
  lang: string;
  previewLabel: string;
  onOpenModal: (title: string, badge: string, desc: string, snippet?: string) => void;
  focusDisabled?: boolean;
  className?: string;
}

function RoadmapCard({
  step,
  lang,
  previewLabel,
  onOpenModal,
  focusDisabled = false,
  className,
}: RoadmapCardProps) {
  const tone = ROADMAP_TONES[step.tone];
  const unit = pickText(step.unit, lang);
  const title = pickText(step.title, lang);
  const desc = pickText(step.desc, lang);
  const meta = pickText(step.meta, lang);

  return (
    <div
      className={cn(
        'flex flex-col justify-between gap-3.5 rounded-[26px] border p-5 shadow-bento transition-all hover:-translate-y-1',
        tone.card,
        className,
      )}
    >
      <div>
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-bold', tone.badge)}>
            {unit}
          </span>
          <span
            className={cn(
              'rounded-full px-2.5 py-1 font-mono text-[10px] font-extrabold',
              tone.pill,
            )}
            dir="ltr"
          >
            {step.chip}
          </span>
        </div>
        <h3 className="mb-1.5 text-base font-extrabold leading-snug sm:text-lg">{title}</h3>
        <p className={cn('text-xs leading-relaxed', tone.sub)}>{desc}</p>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-current/10 pt-2">
        <span className={cn('text-[11px] font-semibold', tone.sub)}>{meta}</span>
        <button
          type="button"
          tabIndex={focusDisabled ? -1 : undefined}
          onClick={() => onOpenModal(title, `${unit} • ${meta}`, desc, step.walkthroughSnippet)}
          className={cn(
            'shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-extrabold transition-transform active:scale-95',
            tone.btn,
          )}
        >
          {previewLabel}
        </button>
      </div>
    </div>
  );
}

const CHEVRON_THRESHOLDS = [...CHEVRON_POSITIONS.map((c) => c.at), 0.96] as const;

function computeDiscreteStage(progress: number, stepThresholds: readonly number[]): number {
  let stepMask = 0;
  for (let i = 0; i < stepThresholds.length; i += 1) {
    if (progress >= stepThresholds[i]!) stepMask |= 1 << i;
  }
  let chevronMask = 0;
  for (let i = 0; i < CHEVRON_THRESHOLDS.length; i += 1) {
    if (progress >= CHEVRON_THRESHOLDS[i]!) chevronMask |= 1 << i;
  }
  return (stepMask << 8) | chevronMask;
}

export const LearningRoadmap = memo(function LearningRoadmap({
  onOpenModal,
}: {
  onOpenModal: (title: string, badge: string, desc: string, snippet?: string) => void;
}) {
  const { t, i18n } = useTranslation('landing');
  const lang = i18n.language;
  const trackRef = useRef<HTMLDivElement>(null);
  const desktopBarRef = useRef<HTMLDivElement>(null);
  const mobileBarRef = useRef<HTMLDivElement>(null);
  const mobileCardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [selectedYear, setSelectedYear] = useState<RoadmapYearKey>('year1');
  const [hasSwitchedYear, setHasSwitchedYear] = useState(false);
  const steps = LANDING_ROADMAP_BY_YEAR[selectedYear];
  const initialReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [stageMask, setStageMask] = useState(() =>
    computeDiscreteStage(
      initialReducedMotion ? 1 : 0,
      steps.map((s) => s.threshold),
    ),
  );
  const stepThresholdsRef = useRef(steps.map((s) => s.threshold));
  useEffect(() => {
    stepThresholdsRef.current = steps.map((s) => s.threshold);
  }, [steps]);

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      if (desktopBarRef.current) desktopBarRef.current.style.transform = 'scaleX(1)';
      if (mobileBarRef.current) mobileBarRef.current.style.transform = 'scaleY(1)';
      return undefined;
    }

    let rafId: number | null = null;
    let isNearViewport = true;

    const computeProgress = () => {
      rafId = null;
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const raw =
        (-rect.top + window.innerHeight * 0.12) / (scrollable + window.innerHeight * 0.05);
      const clamped = Math.max(0, Math.min(1, raw));

      if (desktopBarRef.current) {
        desktopBarRef.current.style.transform = `scaleX(${clamped.toFixed(4)})`;
      }
      if (mobileBarRef.current) {
        mobileBarRef.current.style.transform = `scaleY(${Math.max(0.25, clamped).toFixed(4)})`;
      }

      const nextMask = computeDiscreteStage(clamped, stepThresholdsRef.current);
      setStageMask((prev) => (prev === nextMask ? prev : nextMask));
    };

    const scheduleUpdate = () => {
      if (!isNearViewport || rafId !== null) return;
      rafId = window.requestAnimationFrame(computeProgress);
    };

    const track = trackRef.current;
    let observer: IntersectionObserver | null = null;
    if (track && typeof window.IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isNearViewport = entry.isIntersecting;
          if (isNearViewport) {
            scheduleUpdate();
          }
        },
        { rootMargin: '300px 0px' },
      );
      observer.observe(track);
    }

    computeProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  const scrollToStep = (idx: number) => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';

    if (window.innerWidth < 1024) {
      mobileCardRefs.current[idx]?.scrollIntoView({ behavior, block: 'center' });
      return;
    }

    const track = trackRef.current;
    const step = steps[idx];
    if (!track || !step) return;
    const rect = track.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetProgress = Math.min(1, step.threshold + 0.08);
    window.scrollTo({ top: trackTop + scrollable * targetProgress, behavior });
  };

  const stepMask = stageMask >> 8;
  const chevronMask = stageMask & 0xff;
  let revealedCount = 0;
  let latestIdx = -1;
  steps.forEach((_, idx) => {
    if ((stepMask & (1 << idx)) !== 0) {
      revealedCount += 1;
      latestIdx = idx;
    }
  });

  const previewLabel = t('roadmapStepPreview');
  const badgeText = t('tracksBadge').trim();

  const handleSelectYear = (year: RoadmapYearKey) => {
    if (year === selectedYear) return;
    setSelectedYear(year);
    setHasSwitchedYear(true);
  };

  return (
    <section id="tracks" className="relative z-10 scroll-mt-24 px-4 sm:px-6">
      <div ref={trackRef} className="relative mx-auto max-w-7xl lg:h-[265vh]">
        <div className="flex flex-col justify-center py-16 lg:sticky lg:top-20 lg:min-h-[calc(100vh-5.5rem)] lg:py-8">
          {/* Header Row + Year Switcher + Live Scroll Progress Pill */}
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end lg:mb-8">
            <div className="max-w-xl">
              {badgeText && (
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--border-teal-subtle)] bg-[var(--ice-halo-surface)] px-3.5 py-1 text-xs font-bold text-[var(--ice-halo-ink)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-teal)]" />
                  <span>{badgeText}</span>
                </div>
              )}
              <h2 className="text-3xl font-extrabold leading-[1.12] tracking-tight text-[var(--text)] sm:text-4xl">
                {t('tracksTitle')}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start md:self-end">
              <div
                role="tablist"
                aria-label={t('roadmapYearAria')}
                className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface-translucent)] p-1 shadow-bento"
              >
                {(['year1', 'year2'] as const).map((yr) => {
                  const active = selectedYear === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectYear(yr)}
                      className={cn(
                        'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all sm:px-4',
                        active
                          ? 'bg-[var(--primary)] text-[var(--primary-fg)] shadow-sm'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
                      )}
                    >
                      {yr === 'year1' ? t('roadmapYear1') : t('roadmapYear2')}
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-3 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-translucent)] px-4 py-2 shadow-bento">
                <span className="font-mono text-xs font-extrabold text-[var(--text)]">
                  {revealedCount} / {steps.length}
                </span>
                <div className="flex items-center gap-1.5">
                  {steps.map((step, idx) => (
                    <button
                      key={step.num}
                      type="button"
                      onClick={() => scrollToStep(idx)}
                      aria-label={t('roadmapStepLabel', { num: idx + 1 })}
                      className={cn(
                        'h-2.5 cursor-pointer rounded-full transition-all',
                        idx < revealedCount
                          ? 'w-5 bg-[var(--primary)]'
                          : 'w-2.5 bg-[var(--border)]',
                      )}
                    />
                  ))}
                </div>
                <span className="hidden text-[11px] font-semibold text-[var(--text-secondary)] sm:inline">
                  {t('roadmapScrollHint')}
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Alternating Horizontal Roadmap */}
          <div className="relative hidden select-none lg:block">
            {/* Top Row: Milestones 1 (20%) & 3 (60%) */}
            <div className="grid min-h-[218px] grid-cols-10 items-end">
              {[0, 2].map((stepIdx) => {
                const step = steps[stepIdx]!;
                const lit = (stepMask & (1 << stepIdx)) !== 0;
                return (
                  <div
                    key={step.num}
                    className={cn(
                      'relative col-span-4 flex flex-col items-center px-2.5',
                      stepIdx === 0 ? 'col-start-1' : 'col-start-5',
                    )}
                  >
                    <div
                      aria-hidden={!lit}
                      className={cn(
                        'roadmap-card roadmap-card-top w-full',
                        lit && 'is-revealed',
                        latestIdx === stepIdx && 'is-current',
                      )}
                    >
                      <RoadmapCard
                        key={`${selectedYear}-${step.num}`}
                        step={step}
                        lang={lang}
                        previewLabel={previewLabel}
                        onOpenModal={onOpenModal}
                        focusDisabled={!lit}
                        className={hasSwitchedYear ? 'animate-card-in' : undefined}
                      />
                    </div>
                    <div
                      className={cn(
                        'roadmap-stem roadmap-stem-top mt-2 h-8 w-0.5 rounded-full bg-[var(--primary)]',
                        lit && 'is-lit',
                      )}
                    />
                  </div>
                );
              })}
            </div>

            {/* Center Arrowed Line (Draws 0% -> 100% on Scroll via GPU scaleX) */}
            <div className="relative my-0.5 flex h-10 items-center">
              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
                <div
                  ref={desktopBarRef}
                  className="absolute inset-0 origin-left rtl:origin-right rounded-full bg-[var(--primary)]"
                  style={{ transform: initialReducedMotion ? 'scaleX(1)' : 'scaleX(0)' }}
                />
              </div>

              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <ChevronRight
                  className={cn(
                    'roadmap-chevron absolute top-1/2 end-0 h-6 w-6 translate-x-2 -translate-y-1/2 text-[var(--border)] rtl:-translate-x-2 rtl:rotate-180',
                    (chevronMask & (1 << CHEVRON_POSITIONS.length)) !== 0 && 'is-lit',
                  )}
                />
                {CHEVRON_POSITIONS.map((item, chevronIdx) => (
                  <ChevronRight
                    key={item.left}
                    style={{ insetInlineStart: item.left }}
                    className={cn(
                      'roadmap-chevron absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-[var(--text-secondary)] rtl:translate-x-1/2 rtl:rotate-180',
                      (chevronMask & (1 << chevronIdx)) !== 0 && 'is-lit',
                    )}
                  />
                ))}
              </div>

              {/* 4 Numbered Milestone Nodes */}
              {steps.map((step, idx) => {
                const lit = (stepMask & (1 << idx)) !== 0;
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => scrollToStep(idx)}
                    aria-label={t('roadmapStepLabel', { num: idx + 1 })}
                    style={{ insetInlineStart: NODE_POSITIONS[idx] }}
                    className={cn(
                      'roadmap-node absolute top-1/2 z-10 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 font-mono text-xs font-extrabold rtl:translate-x-1/2',
                      lit
                        ? 'is-lit border-[var(--bezel-border)] bg-[var(--bezel)] text-[var(--butter-pill)] shadow-md'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] shadow-sm',
                    )}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Bottom Row: Milestones 2 (40%) & 4 (80%) */}
            <div className="grid min-h-[218px] grid-cols-10 items-start">
              {[1, 3].map((stepIdx) => {
                const step = steps[stepIdx]!;
                const lit = (stepMask & (1 << stepIdx)) !== 0;
                return (
                  <div
                    key={step.num}
                    className={cn(
                      'relative col-span-4 flex flex-col items-center px-2.5',
                      stepIdx === 1 ? 'col-start-3' : 'col-start-7',
                    )}
                  >
                    <div
                      className={cn(
                        'roadmap-stem roadmap-stem-bottom mb-2 h-8 w-0.5 rounded-full bg-[var(--primary)]',
                        lit && 'is-lit',
                      )}
                    />
                    <div
                      aria-hidden={!lit}
                      className={cn(
                        'roadmap-card roadmap-card-bottom w-full',
                        lit && 'is-revealed',
                        latestIdx === stepIdx && 'is-current',
                      )}
                    >
                      <RoadmapCard
                        key={`${selectedYear}-${step.num}`}
                        step={step}
                        lang={lang}
                        previewLabel={previewLabel}
                        onOpenModal={onOpenModal}
                        focusDisabled={!lit}
                        className={hasSwitchedYear ? 'animate-card-in' : undefined}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile Vertical Timeline Fallback (< lg) */}
          <div className="relative space-y-5 ps-8 lg:hidden">
            <div className="absolute top-2 bottom-2 start-3.5 w-1 overflow-hidden rounded-full bg-[var(--border)]">
              <div
                ref={mobileBarRef}
                className="h-full w-full origin-top rounded-full bg-[var(--primary)]"
                style={{ transform: initialReducedMotion ? 'scaleY(1)' : 'scaleY(0.25)' }}
              />
            </div>

            {steps.map((step, idx) => (
              <div
                key={`${selectedYear}-${step.num}`}
                ref={(el) => {
                  mobileCardRefs.current[idx] = el;
                }}
                className="relative"
              >
                <span className="absolute -start-8 top-5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--bg)] bg-[var(--bezel)] font-mono text-[11px] font-extrabold text-[var(--butter-pill)] shadow-sm">
                  {idx + 1}
                </span>
                <RoadmapCard
                  step={step}
                  lang={lang}
                  previewLabel={previewLabel}
                  onOpenModal={onOpenModal}
                  className={hasSwitchedYear ? 'animate-card-in' : undefined}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});
