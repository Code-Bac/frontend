import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { BrandLogo, ClayAvatar } from '../../components/ui';
import { cn } from '../../lib/utils/cn';
import {
  LANDING_FAQS,
  LANDING_FLASHCARDS,
  LANDING_TESTIMONIALS,
  LANDING_TRACKS,
  pickText,
  resolveLocale,
  SANDBOX_PRESETS,
  type LandingTrack,
  type SandboxPresetKey,
} from './landingData';

function triggerConfettiFromTokens(originEl: HTMLElement | null) {
  if (
    !originEl ||
    (typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  ) {
    return;
  }
  const styles = getComputedStyle(document.documentElement);
  const colors = [
    styles.getPropertyValue('--ice-halo').trim() || 'currentColor',
    styles.getPropertyValue('--butter-pill').trim() || 'currentColor',
    styles.getPropertyValue('--lavender-card').trim() || 'currentColor',
    styles.getPropertyValue('--brand-teal').trim() || 'currentColor',
    styles.getPropertyValue('--primary').trim() || 'currentColor',
  ];
  const rect = originEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  for (let i = 0; i < 18; i += 1) {
    const dot = document.createElement('span');
    dot.className = 'confetti-dot';
    const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.4;
    const dist = 45 + Math.random() * 65;
    dot.style.left = `${cx}px`;
    dot.style.top = `${cy}px`;
    dot.style.background = colors[i % colors.length] ?? 'currentColor';
    dot.style.setProperty('--dx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
    dot.style.setProperty('--dy', `${(Math.sin(angle) * dist - 20).toFixed(1)}px`);
    document.body.appendChild(dot);
    window.setTimeout(() => dot.remove(), 900);
  }
}

export function LandingSections({
  onOpenModal,
}: {
  onOpenModal: (title: string, badge: string, desc: string) => void;
}) {
  const { t, i18n } = useTranslation('landing');
  const lang = i18n.language;
  const locale = resolveLocale(lang);

  // Tracks filter
  const [trackFilter, setTrackFilter] = useState<'all' | LandingTrack['cat']>('all');
  const visibleTracks =
    trackFilter === 'all'
      ? LANDING_TRACKS
      : LANDING_TRACKS.filter((item) => item.cat === trackFilter);

  // Sandbox state
  const [presetKey, setPresetKey] = useState<SandboxPresetKey>('grade');
  const [codeValue, setCodeValue] = useState(SANDBOX_PRESETS.grade.code);
  const [consoleLines, setConsoleLines] = useState<string[] | null>(null);
  const [showXp, setShowXp] = useState(false);
  const [hintIdx, setHintIdx] = useState<number | null>(null);
  const runTimersRef = useRef<number[]>([]);

  const clearRunTimers = () => {
    runTimersRef.current.forEach((id) => window.clearTimeout(id));
    runTimersRef.current = [];
  };

  useEffect(() => clearRunTimers, []);

  const selectPreset = (key: SandboxPresetKey) => {
    clearRunTimers();
    setPresetKey(key);
    setCodeValue(SANDBOX_PRESETS[key].code);
    setConsoleLines(null);
    setShowXp(false);
    setHintIdx(null);
  };

  const handleToggleHint = () => {
    setHintIdx((prev) => {
      if (prev === null) return 0;
      if (prev === 0) return 1;
      return null;
    });
  };

  const handleRunCode = (btn: HTMLButtonElement) => {
    clearRunTimers();
    const lines = SANDBOX_PRESETS[presetKey].lines;
    setConsoleLines([]);
    setShowXp(false);

    lines.forEach((line, idx) => {
      const id = window.setTimeout(() => {
        setConsoleLines((prev) => [...(prev ?? []), line]);
        if (idx === lines.length - 1) {
          setShowXp(true);
          triggerConfettiFromTokens(btn);
        }
      }, idx * 140);
      runTimersRef.current.push(id);
    });
  };

  // Flashcards state
  const [fcIdx, setFcIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [slideDir, setSlideDir] = useState<'next' | 'prev' | null>(null);
  const activeCard = LANDING_FLASHCARDS[fcIdx] ?? LANDING_FLASHCARDS[0]!;

  const goCard = (dir: 'next' | 'prev') => {
    setIsFlipped(false);
    setSlideDir(dir);
    setFcIdx((prev) =>
      dir === 'next'
        ? (prev + 1) % LANDING_FLASHCARDS.length
        : (prev - 1 + LANDING_FLASHCARDS.length) % LANDING_FLASHCARDS.length,
    );
  };

  // Mastery animation on intersection
  const masteryRef = useRef<HTMLDivElement>(null);
  const [masteryShown, setMasteryShown] = useState(
    () => typeof IntersectionObserver === 'undefined',
  );
  const [masteryPct, setMasteryPct] = useState(() =>
    typeof IntersectionObserver === 'undefined' ? 84 : 0,
  );

  useEffect(() => {
    const el = masteryRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return;
    }
    let rafId = 0;
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setMasteryShown(true);
          if (prefersReducedMotion) {
            setMasteryPct(84);
          } else {
            let current = 0;
            const step = () => {
              current += 3;
              if (current >= 84) {
                setMasteryPct(84);
              } else {
                setMasteryPct(current);
                rafId = window.requestAnimationFrame(step);
              }
            };
            rafId = window.requestAnimationFrame(step);
          }
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  // FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Join CTA state
  const [joinEmail, setJoinEmail] = useState('');
  const [joinDone, setJoinDone] = useState(false);
  const joinBtnRef = useRef<HTMLButtonElement>(null);

  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!joinEmail.trim()) return;
    setJoinDone(true);
    triggerConfettiFromTokens(joinBtnRef.current);
    setJoinEmail('');
  };

  const trackToneMap = {
    ice: 'bg-[var(--ice-halo-surface)]',
    butter: 'bg-[var(--butter-surface)]',
    lavender: 'bg-[var(--lavender-surface)]',
  };

  const trackFillMap = {
    ice: 'bg-[var(--ice-halo)]',
    butter: 'bg-[var(--butter-pill)]',
    lavender: 'bg-[var(--lavender-card)]',
  };

  return (
    <>
      {/* 3. CURRICULUM TRACKS BENTO */}
      <section id="tracks" className="px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="mb-3 inline-block rounded-full bg-[var(--ice-halo-surface)] px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[var(--ice-halo-ink)]">
                {t('tracksBadge')}
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">
                {t('tracksTitle')}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(['all', 'python', 'algorithms', 'web', 'exam'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTrackFilter(cat)}
                  className={cn(
                    'cursor-pointer rounded-full px-4 py-2 text-xs transition-all active:scale-95 sm:text-sm',
                    trackFilter === cat
                      ? 'bg-[var(--primary)] font-bold text-[var(--primary-fg)]'
                      : 'border border-[var(--border)] bg-[var(--surface)] font-semibold text-[var(--brand-teal)] hover:border-[var(--brand-teal)]',
                  )}
                >
                  {t(`filters.${cat}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleTracks.map((tr, idx) => {
              const trackUnit = pickText(tr.unitLabel, lang);
              const trackTitle = pickText(tr.title, lang);
              const trackDuration = pickText(tr.duration, lang);
              const trackDesc = pickText(tr.desc, lang);
              return (
                <div
                  key={tr.unitNum}
                  className="track-card animate-card-in flex flex-col justify-between rounded-[26px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-bento transition-all hover:-translate-y-1.5 hover:shadow-lifted"
                  style={{ animationDelay: `${idx * 60}ms` }}
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="rounded-full bg-[var(--surface-subtle)] px-3 py-1 font-mono text-xs font-bold text-[var(--brand-teal)]">
                        {trackUnit}
                      </span>
                      <span
                        className={cn(
                          'track-icon flex h-10 w-10 items-center justify-center rounded-2xl text-lg',
                          trackToneMap[tr.tone],
                        )}
                      >
                        {tr.icon}
                      </span>
                    </div>
                    <h3 className="mb-2 text-lg font-extrabold text-[var(--text)]">{trackTitle}</h3>
                    <p className="mb-5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {trackDesc}
                    </p>
                  </div>

                  <div>
                    <div className="mb-4 h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-1000',
                          trackFillMap[tr.tone],
                        )}
                        style={{ width: tr.pct }}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--text-muted)]">
                        {trackDuration} • {tr.pct}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenModal(trackTitle, `${trackUnit} • ${trackDuration}`, trackDesc)
                        }
                        className="cursor-pointer text-xs font-extrabold text-[var(--text)] underline underline-offset-4 hover:text-[var(--brand-teal)]"
                      >
                        {t('previewUnit')}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. LIVE CODE SANDBOX */}
      <section
        id="sandbox"
        className="border-y border-[var(--border-subtle)] bg-[var(--surface-card-glass)] px-4 py-16 sm:px-6 sm:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-6 lg:col-span-5">
              <div>
                <span className="mb-3 inline-block rounded-full bg-[var(--butter-surface)] px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[var(--butter-ink)]">
                  {t('sandboxBadge')}
                </span>
                <h2 className="mb-3 text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">
                  {t('sandboxTitle')}
                </h2>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {t('sandboxSub')}
                </p>
              </div>

              <div className="space-y-3">
                {(['grade', 'binary', 'recursion'] as const).map((key) => {
                  const p = SANDBOX_PRESETS[key];
                  const active = presetKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => selectPreset(key)}
                      className={cn(
                        'w-full cursor-pointer rounded-2xl p-4 text-start transition-all hover:-translate-y-0.5',
                        active
                          ? 'border-2 border-[var(--surface-teal)] bg-[var(--surface-teal)] text-[var(--text-on-bezel)] shadow-md'
                          : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-subtle)]',
                      )}
                    >
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-sm font-bold">{pickText(p.title, lang)}</span>
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 font-mono text-[11px]',
                            active
                              ? 'bg-white/15 text-[var(--text-on-bezel)]'
                              : key === 'binary'
                                ? 'bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]'
                                : 'bg-[var(--lavender-surface)] text-[var(--text)]',
                          )}
                        >
                          {pickText(p.unit, lang)}
                        </span>
                      </div>
                      <p
                        className={cn(
                          'text-xs',
                          active
                            ? 'text-[var(--text-muted-on-bezel)]'
                            : 'text-[var(--text-secondary)]',
                        )}
                      >
                        {pickText(p.summary, lang)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dark Code Editor Window */}
            <div className="lg:col-span-7" dir="ltr">
              <div className="rounded-[28px] border border-[var(--border-teal-subtle)] bg-[var(--bezel)] p-3 shadow-bezel sm:p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-[var(--lavender-card)]" />
                    <span className="h-3 w-3 rounded-full bg-[var(--butter-pill)]" />
                    <span className="h-3 w-3 rounded-full bg-[var(--ice-halo)]" />
                    <span className="ms-2 font-mono text-xs text-[var(--text-muted-on-bezel)]">
                      {SANDBOX_PRESETS[presetKey].file}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleToggleHint}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--butter-pill)]/40 bg-[var(--butter-pill)]/15 px-3.5 py-2 text-xs font-bold text-[var(--butter-pill)] transition-all hover:bg-[var(--butter-pill)]/25 active:scale-95"
                    >
                      <span>{t('aiHintBtn')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleRunCode(e.currentTarget)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--ice-halo)] px-4 py-2 text-xs font-bold text-[var(--vantablack)] transition-all hover:bg-[var(--butter-pill)] active:scale-95"
                    >
                      <span>{t('runCodeBtn')}</span>
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {hintIdx !== null && (
                  <div
                    dir={locale === 'ar' ? 'rtl' : 'ltr'}
                    className="mx-1 mb-2.5 rounded-2xl border border-[var(--butter-pill)]/35 bg-[var(--butter-pill)]/15 px-4 py-2.5 text-xs text-[var(--butter-pill)] animate-pop"
                  >
                    {SANDBOX_PRESETS[presetKey].hints[locale][hintIdx]}
                  </div>
                )}

                <div className="rounded-2xl border border-[var(--bezel-border)] bg-[var(--bezel-editor-bg)] p-3 sm:p-4">
                  <textarea
                    value={codeValue}
                    onChange={(e) => setCodeValue(e.target.value)}
                    spellCheck={false}
                    rows={9}
                    aria-label={t('sandboxAria')}
                    className="code-scroll w-full resize-none bg-transparent font-mono text-xs leading-relaxed text-[var(--text-on-bezel)] focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="mt-3 rounded-2xl border border-[var(--bezel-border)] bg-[var(--bezel-console)] p-3.5 sm:p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted-on-bezel)]">
                      {t('consoleOutput')}
                    </span>
                    {showXp && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--butter-pill)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--vantablack)] animate-pop">
                        {t('xpEarned')}
                      </span>
                    )}
                  </div>
                  <pre className="min-h-[82px] whitespace-pre-wrap font-mono text-xs leading-relaxed text-[var(--ice-halo)]">
                    {(consoleLines ?? [t('consoleReady')]).join('\n')}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. 3D BILINGUAL FLASHCARDS & MASTERY SNAPSHOT */}
      <section id="flashcards" className="px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="mb-3 inline-block rounded-full bg-[var(--lavender-surface)] px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[var(--text)]">
              {t('fcBadge')}
            </span>
            <h2 className="mb-3 text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">
              {t('fcTitle')}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] sm:text-base">{t('fcSub')}</p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* Flashcard Deck */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div
                key={`${fcIdx}-${slideDir ?? ''}`}
                onClick={() => setIsFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsFlipped((f) => !f);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-pressed={isFlipped}
                className={cn(
                  'flashcard-container perspective-1000 h-[310px] w-full cursor-pointer sm:h-[330px]',
                  slideDir === 'next'
                    ? 'deck-slide-next'
                    : slideDir === 'prev'
                      ? 'deck-slide-prev'
                      : '',
                )}
              >
                <div className={cn('flashcard-inner', isFlipped && 'is-flipped')}>
                  {/* Front */}
                  <div className="flashcard-face flex flex-col justify-between rounded-[28px] border-2 border-[var(--border)] bg-[var(--surface)] p-6 shadow-bento sm:p-8">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[var(--lavender-surface)] px-3 py-1 font-mono text-xs font-bold text-[var(--text)]">
                        {pickText(activeCard.tag, lang)}
                      </span>
                      <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--text-muted)]">
                        {t('clickToFlip')}
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="my-auto py-4">
                      <h3 className="text-xl font-extrabold leading-snug text-[var(--text)] sm:text-2xl">
                        {pickText(activeCard.q, lang)}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <span>{t('tapToReveal')}</span>
                      <span className="font-mono font-bold text-[var(--brand-teal)]" dir="ltr">
                        &lt;CodeBac/&gt;
                      </span>
                    </div>
                  </div>

                  {/* Back */}
                  <div className="flashcard-face flashcard-back flex flex-col justify-between rounded-[28px] border-2 border-[var(--bezel)] bg-[var(--surface-teal)] p-6 text-[var(--text-on-bezel)] shadow-lifted sm:p-8">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[var(--ice-halo)] px-3 py-1 font-mono text-xs font-bold text-[var(--vantablack)]">
                        {t('answerAndCode')}
                      </span>
                      <span className="text-xs text-[var(--text-muted-on-bezel)]">
                        {t('clickToFlipBack')}
                      </span>
                    </div>

                    <div className="my-auto space-y-3">
                      <p className="text-base font-bold leading-snug text-[var(--text-on-bezel)] sm:text-lg">
                        {pickText(activeCard.a, lang)}
                      </p>
                      <pre
                        className="overflow-x-auto rounded-xl border border-white/10 bg-black/55 p-3 font-mono text-xs text-[var(--butter-pill)]"
                        dir="ltr"
                      >
                        {activeCard.code}
                      </pre>
                    </div>

                    <div className="text-xs text-[var(--text-muted-on-bezel)]">
                      {t('verifiedBadge')}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => goCard('prev')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-xs font-bold text-[var(--text)] transition-all hover:bg-[var(--ice-halo-surface)] active:scale-95 sm:text-sm"
                >
                  {t('prevCard')}
                </button>
                <div className="flex items-center gap-1.5">
                  {LANDING_FLASHCARDS.map((_, idx) => (
                    <span
                      key={idx}
                      className={cn(
                        'h-2.5 rounded-full transition-all duration-300',
                        idx === fcIdx ? 'w-6 bg-[var(--primary)]' : 'w-2.5 bg-[var(--border)]',
                      )}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => goCard('next')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2.5 text-xs font-bold text-[var(--primary-fg)] transition-all hover:bg-[var(--primary-hover)] active:scale-95 sm:text-sm"
                >
                  {t('nextCard')}
                </button>
              </div>
            </div>

            {/* Weekly Mastery Report */}
            <div
              ref={masteryRef}
              className="flex flex-col justify-between rounded-[28px] border border-[var(--border-subtle)] bg-[var(--surface)] p-6 shadow-bento sm:p-8 lg:col-span-6"
            >
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {t('snapshotLabel')}
                  </span>
                  <h3 className="mt-1 text-xl font-extrabold text-[var(--text)] sm:text-2xl">
                    {t('weeklyMasteryTitle')}
                  </h3>
                </div>
                <span className="-rotate-2 rounded-full bg-[var(--bezel)] px-3 py-1.5 text-xs font-bold text-[var(--text-on-bezel)] shadow-sm">
                  {t('streakPill')}
                </span>
              </div>

              <div className="mb-6 grid grid-cols-1 items-center gap-6 sm:grid-cols-2">
                <div className="flex items-center gap-4 rounded-2xl bg-[var(--surface-subtle)] p-4">
                  <div className="relative h-20 w-20 shrink-0">
                    <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                      <circle
                        cx="40"
                        cy="40"
                        r="32"
                        fill="none"
                        stroke="var(--border)"
                        strokeWidth="8"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r="32"
                        fill="none"
                        stroke="var(--brand-teal)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray="201"
                        strokeDashoffset={masteryShown ? 32 : 201}
                        style={{
                          transition: 'stroke-dashoffset 1.3s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-base font-extrabold text-[var(--text)]">
                      {masteryPct}%
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-[var(--text)]">
                      {t('syllabusMastery')}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {t('unitsCompleted')}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-[var(--surface-subtle)] p-4">
                  <div className="mb-3 flex items-center justify-between text-xs font-bold text-[var(--text)]">
                    <span>{t('studyMinutes')}</span>
                    <span className="text-[var(--text-secondary)]">{t('studyHours')}</span>
                  </div>
                  <div
                    className={cn(
                      'flex h-16 items-end justify-between gap-1.5',
                      masteryShown && 'bars-visible',
                    )}
                  >
                    {[
                      { h: 'h-7', cls: 'bg-[var(--text-secondary)]/45', bold: false },
                      { h: 'h-12', cls: 'bg-[var(--brand-teal)]', bold: false },
                      { h: 'h-10', cls: 'bg-[var(--brand-teal)]', bold: false },
                      { h: 'h-14', cls: 'bg-[var(--text-secondary)]', bold: false },
                      { h: 'h-9', cls: 'bg-[var(--brand-teal)]', bold: false },
                      { h: 'h-14', cls: 'bg-[var(--brand-teal)]', bold: false },
                      { h: 'h-11', cls: 'bg-[var(--text-secondary)]', bold: true },
                    ].map((b, i) => {
                      const days = t('studyDays', { returnObjects: true }) as string[];
                      const dayLabel = Array.isArray(days) ? (days[i] ?? '') : '';
                      return (
                        <div
                          key={i}
                          className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                        >
                          <div
                            className={cn('study-bar w-full rounded-t-md', b.h, b.cls)}
                            style={{ transitionDelay: `${i * 70}ms` }}
                          />
                          <span
                            className={cn(
                              'text-[10px]',
                              b.bold ? 'font-bold text-[var(--text)]' : 'text-[var(--text-muted)]',
                            )}
                          >
                            {dayLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-2xl bg-[var(--ice-halo-surface)] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface)] text-sm font-extrabold text-[var(--brand-teal)] shadow-sm">
                    CS
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[var(--ice-halo-ink)]">
                      {t('nextMockLabel')}
                    </div>
                    <div className="text-sm font-extrabold text-[var(--text)]">
                      {t('nextMockTitle')}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--text)]">
                  {t('inSixDays')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. PEER STORIES & FAQ */}
      <section
        id="faq"
        className="border-t border-[var(--border-subtle)] bg-[var(--surface-card-glass)] px-4 py-16 sm:px-6 sm:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="mb-3 text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">
              {t('storiesTitle')}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] sm:text-base">{t('storiesSub')}</p>
          </div>

          <div className="mb-20 grid grid-cols-1 gap-6 md:grid-cols-3">
            {LANDING_TESTIMONIALS.map((item) => (
              <div
                key={item.avatar}
                className="testimonial-card flex flex-col justify-between rounded-[26px] border border-[var(--border-subtle)] bg-[var(--surface)] p-6 shadow-bento transition-all hover:-translate-y-1.5 hover:shadow-lifted"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                        <ClayAvatar avatarKey={item.avatar} className="h-12 w-12" />
                      </div>
                      <div>
                        <div className="text-sm font-extrabold text-[var(--text)]">
                          {pickText(item.name, lang)}
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {pickText(item.city, lang)}
                        </div>
                      </div>
                    </div>
                    <span className="tilted-pill shrink-0 -rotate-2 rounded-full bg-[var(--bezel)] px-3 py-1 text-[10px] font-bold text-[var(--text-on-bezel)]">
                      {pickText(item.badge, lang)}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    “{pickText(item.quote, lang)}”
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mx-auto max-w-3xl">
            <h3 className="mb-8 text-center text-2xl font-extrabold text-[var(--text)] sm:text-3xl">
              {t('faqTitle')}
            </h3>
            <div className="space-y-3">
              {LANDING_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.q.en}
                    className={cn(
                      'faq-item overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] transition-shadow hover:shadow-sm',
                      isOpen && 'is-open',
                    )}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq((prev) => (prev === idx ? null : idx))}
                      className="flex w-full cursor-pointer items-center justify-between px-5 py-4 text-start text-sm font-bold text-[var(--text)] sm:text-base"
                    >
                      <span>{pickText(faq.q, lang)}</span>
                      <span className="faq-icon ms-3 shrink-0 font-mono text-xl leading-none text-[var(--brand-teal)]">
                        +
                      </span>
                    </button>
                    <div className="faq-content">
                      <div className="faq-inner">
                        <p className="px-5 pb-4 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                          {pickText(faq.a, lang)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. DARK BEZEL FINAL CTA & FOOTER */}
      <section id="join-cta" className="px-4 py-12 sm:px-6 sm:py-16">
        <div
          className="relative mx-auto max-w-6xl overflow-hidden rounded-[34px] border border-[var(--bezel-border)] p-8 text-[var(--text-on-bezel)] shadow-bezel sm:p-14"
          style={{ background: 'var(--gradient-cta)' }}
        >
          <div
            className="animate-float-slow pointer-events-none absolute top-6 right-10 font-mono text-3xl font-bold text-white/10"
            dir="ltr"
          >
            =&gt;
          </div>
          <div
            className="animate-float-delayed pointer-events-none absolute bottom-6 left-10 font-mono text-3xl font-bold text-white/10"
            dir="ltr"
          >
            &lt;/&gt;
          </div>

          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <div className="avatar-wave-group mb-5 flex justify-center -space-x-3 rtl:space-x-reverse">
              {(['kamal', 'salma', 'mariam', 'omar', 'karim'] as const).map((k) => (
                <div
                  key={k}
                  className="avatar-wave-item h-11 w-11 overflow-hidden rounded-full bg-[var(--child-of-light)] ring-2 ring-[var(--bezel)]"
                >
                  <ClayAvatar avatarKey={k} className="h-11 w-11" />
                </div>
              ))}
            </div>

            <h2 className="mb-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              {t('ctaFinalTitle')}
            </h2>
            <p className="mb-8 text-sm text-[var(--text-muted-on-bezel)] sm:text-base">
              {t('ctaFinalSub')}
            </p>

            <form
              onSubmit={handleJoinSubmit}
              className="mx-auto flex max-w-lg flex-col items-center gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                value={joinEmail}
                onChange={(e) => setJoinEmail(e.target.value)}
                placeholder={t('joinEmailPlaceholder')}
                className="w-full flex-1 rounded-full border border-[var(--bezel-input-border)] bg-[var(--bezel-input-bg)] px-5 py-3.5 text-sm text-[var(--text-on-bezel)] placeholder:text-[var(--text-muted-on-bezel)] focus:outline-none focus:ring-2 focus:ring-[var(--ice-halo)]"
              />
              <button
                ref={joinBtnRef}
                type="submit"
                className="btn-shimmer w-full shrink-0 cursor-pointer rounded-full bg-[var(--child-of-light)] px-7 py-3.5 text-sm font-extrabold text-[var(--vantablack)] transition-transform hover:bg-[var(--ice-halo)] active:scale-95 sm:w-auto"
              >
                {t('joinBtn')}
              </button>
            </form>

            {joinDone && (
              <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-[var(--ice-halo)] px-4 py-2 text-xs font-bold text-[var(--vantablack)] animate-pop sm:text-sm">
                <span>{t('joinConfirmed')}</span>
                <Link to="/register" className="underline underline-offset-2">
                  {t('startFree')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border)] bg-[var(--bg)] px-4 pt-14 pb-10 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="col-span-2 md:col-span-1">
              <div className="mb-3 text-[var(--text)]">
                <BrandLogo size="lg" />
              </div>
              <p className="max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
                {t('footerTagline')}
              </p>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                {t('footerTracks')}
              </h4>
              <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                <li>
                  <a href="#tracks" className="hover:text-[var(--text)]">
                    {t('footerLinks.pythonCore')}
                  </a>
                </li>
                <li>
                  <a href="#tracks" className="hover:text-[var(--text)]">
                    {t('footerLinks.algorithmsLogic')}
                  </a>
                </li>
                <li>
                  <a href="#tracks" className="hover:text-[var(--text)]">
                    {t('footerLinks.webSql')}
                  </a>
                </li>
                <li>
                  <a href="#tracks" className="hover:text-[var(--text)]">
                    {t('footerLinks.bacPrep')}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                {t('footerPlatform')}
              </h4>
              <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                <li>
                  <a href="#workspace-preview" className="hover:text-[var(--text)]">
                    {t('footerLinks.peerWorkspace')}
                  </a>
                </li>
                <li>
                  <a href="#sandbox" className="hover:text-[var(--text)]">
                    {t('footerLinks.liveIde')}
                  </a>
                </li>
                <li>
                  <a href="#flashcards" className="hover:text-[var(--text)]">
                    {t('footerLinks.flashcards3d')}
                  </a>
                </li>
                <li>
                  <Link to="/login" className="hover:text-[var(--text)]">
                    {t('logIn')}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                {t('footerCommunity')}
              </h4>
              <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                <li>
                  <a href="#workspace-preview" className="hover:text-[var(--text)]">
                    {t('footerLinks.weeklyLeaderboard')}
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-[var(--text)]">
                    {t('footerLinks.studyGroups')}
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-[var(--text)]">
                    {t('footerLinks.helpCenter')}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row">
            <span>{t('footerCopyright')}</span>
            {/* <span className="font-mono text-[var(--brand-teal)]">{t('footerInteractive')}</span> */}
          </div>
        </div>
      </footer>
    </>
  );
}
