import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Crown,
  GraduationCap,
  Play,
  Search,
  Terminal,
  Trophy,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { BrandLogo, ClayAvatar } from '../../components/ui';
import { cn } from '../../lib/utils/cn';
import {
  HERO_PARTICLES,
  LANDING_LEADERBOARD,
  pickText,
  WORKSPACE_CARDS,
  type PeerCardItem,
} from './landingData';

interface HeroSectionProps {
  onOpenModal: (title: string, badge: string, desc: string, snippet?: string) => void;
}

function WaveformSvg() {
  return (
    <svg
      className="h-4 w-4 shrink-0 text-[var(--text)]"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect className="eq-bar" x="2" y="8" width="2" height="4" rx="1" />
      <rect className="eq-bar" x="6" y="4" width="2" height="12" rx="1" />
      <rect className="eq-bar" x="10" y="6" width="2" height="8" rx="1" />
      <rect className="eq-bar" x="14" y="3" width="2" height="14" rx="1" />
      <rect className="eq-bar" x="18" y="7" width="2" height="6" rx="1" />
    </svg>
  );
}

export const HeroSection = memo(function HeroSection({ onOpenModal }: HeroSectionProps) {
  const { t, i18n } = useTranslation('landing');
  const lang = i18n.language;
  const heroRef = useRef<HTMLElement>(null);
  const [peerQuery, setPeerQuery] = useState('');
  const [activeCardId, setActiveCardId] = useState('c4');
  const [lbMode, setLbMode] = useState<'week' | 'all'>('week');

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const wraps = Array.from(hero.querySelectorAll<HTMLElement>('.parallax-wrap')).map((el) => ({
      el,
      depth: Number.parseFloat(el.dataset.parallaxDepth || '16'),
    }));

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frameId = 0;
    let isVisible = true;
    let cachedRect: DOMRect | null = null;

    const updateRect = () => {
      cachedRect = hero.getBoundingClientRect();
    };

    const stopLoop = () => {
      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    const tick = () => {
      frameId = 0;
      if (!isVisible) return;

      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      const settled =
        Math.abs(targetX - currentX) < 0.001 && Math.abs(targetY - currentY) < 0.001;
      if (settled) {
        currentX = targetX;
        currentY = targetY;
      }

      for (let i = 0; i < wraps.length; i += 1) {
        const item = wraps[i]!;
        item.el.style.transform = `translate3d(${(currentX * item.depth).toFixed(2)}px, ${(currentY * item.depth).toFixed(2)}px, 0)`;
      }

      if (!settled) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (frameId === 0 && isVisible && wraps.length > 0) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const onEnter = () => {
      updateRect();
    };

    const onMove = (e: MouseEvent) => {
      const rect = cachedRect ?? hero.getBoundingClientRect();
      cachedRect = rect;
      if (rect.width === 0 || rect.height === 0) return;
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      startLoop();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      startLoop();
    };

    const onViewportChange = () => {
      cachedRect = null;
    };

    let observer: IntersectionObserver | null = null;
    if (typeof window.IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.isIntersecting;
          if (isVisible) {
            delete hero.dataset.offscreen;
            cachedRect = null;
            if (currentX !== targetX || currentY !== targetY) {
              startLoop();
            }
          } else {
            hero.dataset.offscreen = 'true';
            stopLoop();
          }
        },
        { rootMargin: '120px 0px' },
      );
      observer.observe(hero);
    }

    hero.addEventListener('mouseenter', onEnter);
    hero.addEventListener('mousemove', onMove);
    hero.addEventListener('mouseleave', onLeave);
    window.addEventListener('resize', onViewportChange, { passive: true });
    window.addEventListener('scroll', onViewportChange, { passive: true });

    return () => {
      hero.removeEventListener('mouseenter', onEnter);
      hero.removeEventListener('mousemove', onMove);
      hero.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange);
      observer?.disconnect();
      delete hero.dataset.offscreen;
      stopLoop();
    };
  }, []);

  const filteredCards = useMemo(() => {
    const q = peerQuery.trim().toLowerCase();
    return WORKSPACE_CARDS.filter((c) => {
      if (!q) return true;
      if ('isLavender' in c) {
        return c.title.en.toLowerCase().includes(q) || c.title.ar.toLowerCase().includes(q);
      }
      return (
        c.name.en.toLowerCase().includes(q) ||
        c.name.ar.toLowerCase().includes(q) ||
        c.role.en.toLowerCase().includes(q) ||
        c.role.ar.toLowerCase().includes(q) ||
        c.lesson.en.toLowerCase().includes(q) ||
        c.lesson.ar.toLowerCase().includes(q) ||
        c.unit.includes(q)
      );
    });
  }, [peerQuery]);

  const activePeer = useMemo(
    () =>
      (WORKSPACE_CARDS.find((c) => c.id === activeCardId && !('isLavender' in c)) as
        | PeerCardItem
        | undefined) ?? (WORKSPACE_CARDS[3] as PeerCardItem),
    [activeCardId],
  );

  const { podiumSlots, restRows } = useMemo(() => {
    const lbEntries = LANDING_LEADERBOARD[lbMode];
    const slots = [
      {
        entry: lbEntries[1],
        rank: 2,
        heightClass: 'h-14',
        toneClass:
          'bg-[var(--lavender-surface)] text-[var(--lavender-ink)] border-[var(--lavender-border)]',
      },
      {
        entry: lbEntries[0],
        rank: 1,
        heightClass: 'h-20',
        toneClass:
          'bg-[var(--butter-surface)] text-[var(--butter-ink)] border-[var(--butter-border)]',
      },
      {
        entry: lbEntries[2],
        rank: 3,
        heightClass: 'h-11',
        toneClass:
          'bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)] border-[var(--border-teal-subtle)]',
      },
    ].filter((slot): slot is typeof slot & { entry: NonNullable<(typeof lbEntries)[number]> } =>
      Boolean(slot.entry),
    );
    return { podiumSlots: slots, restRows: lbEntries.slice(3) };
  }, [lbMode]);

  const heroTitleLine2 = t('heroTitleLine2').trim();
  const learningPlanText = t('learningPlan').trim();

  return (
    <section
      ref={heroRef}
      id="heroSection"
      className="relative overflow-hidden px-4 pt-24 pb-18 sm:px-6 sm:pt-28 sm:pb-24"
      style={{ background: 'var(--gradient-hero)' }}
    >
      {/* Drifting Pastel Orbs */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className="blob-drift-a absolute -top-24 -left-20 h-80 w-80 sm:h-[420px] sm:w-[420px] rounded-full bg-[var(--ice-halo)] blur-3xl"
          style={{ opacity: 'var(--orb-opacity)' }}
        />
        <div
          className="blob-drift-b absolute top-10 -right-24 h-72 w-72 sm:h-[400px] sm:w-[400px] rounded-full bg-[var(--lavender-card)] blur-3xl"
          style={{ opacity: 'var(--orb-opacity)' }}
        />
        <div
          className="blob-drift-a absolute top-[340px] left-1/3 h-64 w-64 sm:h-96 sm:w-96 rounded-full bg-[var(--butter-pill)] blur-3xl"
          style={{ opacity: 'var(--orb-opacity)', animationDelay: '-5s' }}
        />
      </div>

      {/* Rising Particles */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        {HERO_PARTICLES.map((p) =>
          p.isDot ? (
            <span
              key={p.id}
              className="hero-particle h-1.5 w-1.5 rounded-full"
              style={
                {
                  left: p.left,
                  backgroundColor: p.color,
                  '--dur': p.dur,
                  '--delay': p.delay,
                  '--drift-x': p.drift,
                } as React.CSSProperties
              }
            />
          ) : (
            <span
              key={p.id}
              className="hero-particle font-mono text-[11px] font-bold"
              style={
                {
                  left: p.left,
                  color: p.color,
                  '--dur': p.dur,
                  '--delay': p.delay,
                  '--drift-x': p.drift,
                } as React.CSSProperties
              }
            >
              {p.sym}
            </span>
          ),
        )}
      </div>

      {/* Constellation of Floating Code Elements */}
      <div
        className="pointer-events-none absolute inset-0 z-0 mx-auto max-w-[1440px] select-none"
        aria-hidden="true"
        dir="ltr"
      >
        <div
          className="parallax-wrap hidden sm:block absolute top-24 left-3 sm:top-24 sm:left-8 lg:left-14"
          data-parallax-depth="24"
        >
          <div className="float-orbit-a flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-translucent)] px-3 py-1.5 font-mono text-[11px] sm:text-xs font-bold text-[var(--brand-teal)] shadow-bento backdrop-blur-sm">
            <span className="text-[var(--text-secondary)]">&lt;/&gt;</span> Python
          </div>
        </div>

        <div
          className="parallax-wrap hidden sm:block absolute top-24 right-3 sm:top-24 sm:right-10 lg:right-16"
          data-parallax-depth="-26"
        >
          <div className="float-orbit-c rounded-full border border-[var(--lavender-border)] bg-[var(--lavender-surface)] px-3 py-1.5 font-mono text-[11px] sm:text-xs font-bold text-[var(--text)] shadow-bento">
            +50 XP ⚡
          </div>
        </div>

        <div
          className="parallax-wrap hidden md:block absolute top-48 left-4 lg:left-12 xl:left-20"
          data-parallax-depth="32"
        >
          <div className="float-orbit-b flex items-center gap-2 rounded-2xl border border-[var(--bezel-border)] bg-[var(--bezel)] px-3.5 py-2 font-mono text-xs font-bold text-[var(--ice-halo)] shadow-lifted">
            <span className="h-2 w-2 rounded-full bg-[var(--butter-pill)]" />
            def solve():
          </div>
        </div>

        <div
          className="parallax-wrap hidden md:block absolute top-52 right-5 lg:right-14 xl:right-24"
          data-parallax-depth="-30"
        >
          <div className="float-orbit-a rounded-full border border-[var(--butter-border)] bg-[var(--butter-surface)] px-3.5 py-1.5 font-mono text-xs font-bold text-[var(--butter-ink)] shadow-bento">
            O(log n)
          </div>
        </div>

        <div
          className="parallax-wrap hidden lg:block absolute top-[320px] left-6 xl:left-14"
          data-parallax-depth="20"
        >
          <div className="float-drift-slow rounded-full border border-[var(--border-teal-subtle)] bg-[var(--ice-halo-surface)] px-3.5 py-1.5 font-mono text-xs font-bold text-[var(--ice-halo-ink)] shadow-bento">
            SELECT *
          </div>
        </div>

        <div
          className="parallax-wrap hidden lg:block absolute top-[330px] right-6 xl:right-14"
          data-parallax-depth="-22"
        >
          <div className="float-orbit-b rounded-xl border border-[var(--border)] bg-[var(--surface-translucent)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--text)] shadow-bento backdrop-blur-sm">
            [0, 1, 1, 2]
          </div>
        </div>

        <div
          className="parallax-wrap hidden sm:block absolute top-[260px] left-3 md:top-[410px] md:left-16 xl:left-24"
          data-parallax-depth="18"
        >
          <div className="float-orbit-c rounded-full border border-[var(--bezel-border)] bg-[var(--bezel)] px-3 py-1 font-mono text-[11px] font-bold text-[var(--text-on-bezel)] shadow-md">
            🔥 14d
          </div>
        </div>

        <div
          className="parallax-wrap hidden sm:block absolute top-[270px] right-3 md:top-[415px] md:right-16 xl:right-24"
          data-parallax-depth="-20"
        >
          <div className="float-orbit-a flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--bezel-border)] bg-[var(--surface-teal)] font-mono text-sm font-bold text-[var(--butter-pill)] shadow-lifted">
            &gt;_
          </div>
        </div>

        <div
          className="parallax-wrap hidden lg:block absolute top-32 left-[22%]"
          style={{ opacity: 'var(--glyph-opacity)' }}
          data-parallax-depth="14"
        >
          <div className="float-drift-slow font-mono text-3xl font-extrabold text-[var(--brand-teal)]">
            {'{ }'}
          </div>
        </div>
        <div
          className="parallax-wrap hidden lg:block absolute top-28 right-[22%]"
          style={{ opacity: 'var(--glyph-opacity)' }}
          data-parallax-depth="-16"
        >
          <div className="float-orbit-c font-mono text-2xl font-extrabold text-[var(--text-secondary)]">
            =&gt;
          </div>
        </div>
        <div
          className="parallax-wrap hidden md:block absolute top-64 left-[14%]"
          style={{ opacity: 'var(--glyph-opacity)' }}
          data-parallax-depth="12"
        >
          <div className="float-orbit-c font-mono text-xl font-bold text-[var(--brand-teal)]">
            λ
          </div>
        </div>
        <div
          className="parallax-wrap hidden md:block absolute top-64 right-[14%]"
          style={{ opacity: 'var(--glyph-opacity)' }}
          data-parallax-depth="-14"
        >
          <div className="float-orbit-a font-mono text-lg font-bold text-[var(--text-secondary)]">
            !=
          </div>
        </div>

        <div
          className="parallax-wrap absolute top-24 left-[32%] opacity-65"
          data-parallax-depth="15"
        >
          <svg
            className="spin-gentle h-5 w-5 text-[var(--brand-teal)]"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
          </svg>
        </div>
        <div
          className="parallax-wrap absolute top-36 right-[29%] opacity-75"
          data-parallax-depth="-17"
        >
          <svg
            className="spin-gentle h-4 w-4 text-[var(--text-secondary)]"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
          </svg>
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Hero Copy */}
        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-14 reveal is-visible">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-translucent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--brand-teal)] shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--brand-teal)] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--brand-teal)]" />
            </span>
            <span>{t('heroBadge')}</span>
          </div>

          <h1 className="mb-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-[var(--text)] sm:text-5xl lg:text-6xl">
            {t('heroTitleLine1')}
            {heroTitleLine2 && (
              <>
                <br className="hidden sm:block" /> {heroTitleLine2}
              </>
            )}
          </h1>

          <p className="mx-auto mb-8 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            {t('heroSub')}
          </p>

          <div className="mb-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              to="/register"
              className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-7 py-3.5 text-sm font-bold text-[var(--primary-fg)] shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[var(--primary-hover)] active:scale-95 sm:w-auto sm:text-base"
            >
              <span>{t('ctaPrimary')}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>

            <a
              href="#sandbox"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[var(--brand-teal)] bg-[var(--surface)] px-7 py-3.5 text-sm font-bold text-[var(--brand-teal)] transition-all hover:-translate-y-0.5 hover:bg-[var(--ice-halo-surface)] active:scale-95 sm:w-auto sm:text-base"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{t('ctaSecondary')}</span>
            </a>
          </div>

          <div className="avatar-wave-group inline-flex cursor-default flex-wrap items-center justify-center gap-3 rounded-full border border-[var(--border)] bg-[var(--surface-translucent)] px-4 py-2 shadow-sm backdrop-blur-sm">
            <div className="flex -space-x-2.5 rtl:space-x-reverse">
              {(['omar', 'salma', 'mariam', 'karim'] as const).map((k) => (
                <div
                  key={k}
                  className="avatar-wave-item h-8 w-8 overflow-hidden rounded-full bg-[var(--surface-subtle)] ring-2 ring-[var(--surface)]"
                >
                  <ClayAvatar avatarKey={k} className="h-8 w-8" />
                </div>
              ))}
            </div>
            <p className="text-xs font-semibold text-[var(--brand-teal)] sm:text-sm">
              {t('heroSocial')}
            </p>
          </div>
        </div>

        {/* Iconic Interactive App Window */}
        <div id="workspace-preview" className="relative mx-auto max-w-6xl reveal-scale is-visible">
          <div className="rounded-[30px] border border-[var(--border-teal-subtle)] bg-[var(--bezel)] p-2.5 shadow-bezel sm:rounded-[38px] sm:p-3.5">
            <div className="relative flex items-center justify-between px-4 pt-2 pb-4 text-[var(--text-on-bezel)] sm:px-7">
              <div className="flex items-center gap-2">
                <BrandLogo size="sm" />
              </div>

              <div className="hidden items-center gap-6 text-xs text-[var(--text-muted-on-bezel)] md:flex">
                {learningPlanText ? (
                  <span className="flex items-center gap-1.5 font-semibold text-[var(--text-on-bezel)]">
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    <span>{learningPlanText}</span>
                  </span>
                ) : (
                  <GraduationCap
                    className="h-4 w-4 text-[var(--text-on-bezel)]"
                    aria-hidden="true"
                  />
                )}
                <Users className="h-4 w-4" aria-hidden="true" />
                <Clock className="h-4 w-4" aria-hidden="true" />
                <Terminal className="h-4 w-4" aria-hidden="true" />
              </div>

              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-[var(--lavender-surface)] ring-2 ring-white/20">
                  <ClayAvatar avatarKey="youssef" className="h-8 w-8" />
                </div>
                <div className="hidden leading-tight sm:block">
                  <div className="text-xs font-bold text-[var(--text-on-bezel)]">
                    {pickText({ en: 'Youssef Adel', ar: 'يوسف عادل' }, lang)}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted-on-bezel)]" dir="ltr">
                    youssef@codebac.eg
                  </div>
                </div>
              </div>
            </div>

            {/* Inner Workspace */}
            <div className="rounded-[24px] bg-[var(--bg)] p-4 sm:rounded-[30px] sm:p-6 lg:p-7">
              <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
                {/* Left 8 cols */}
                <div className="lg:col-span-8">
                  <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-extrabold text-[var(--text)] sm:text-2xl">
                        {t('peersTitle')}
                      </h2>
                      <GraduationCap
                        className="h-6 w-6 shrink-0 text-[var(--brand-teal)]"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search
                        className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={peerQuery}
                        onChange={(e) => setPeerQuery(e.target.value)}
                        aria-label={t('searchPlaceholder')}
                        placeholder={t('searchPlaceholder')}
                        className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] py-2 ps-9 pe-4 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]/30 sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredCards.map((card) => {
                      if ('isLavender' in card) {
                        const cardTitle = pickText(card.title, lang);
                        const cardBadge = pickText(card.badge, lang);
                        const cardDesc = pickText(card.desc, lang);
                        return (
                          <button
                            key={card.id}
                            type="button"
                            onClick={() =>
                              onOpenModal(cardTitle, cardBadge, cardDesc, card.walkthroughSnippet)
                            }
                            className="peer-card relative flex min-h-[210px] cursor-pointer flex-col items-center justify-between overflow-hidden rounded-[24px] border border-[var(--lavender-border)] bg-[var(--lavender-surface)] p-5 text-center"
                          >
                            <span
                              className="animate-float-slow absolute top-3 start-4 font-mono text-xs font-bold text-[var(--lavender-ink)] opacity-60"
                              dir="ltr"
                              aria-hidden="true"
                            >
                              &lt;/&gt;
                            </span>
                            <span
                              className="animate-float-delayed absolute top-12 end-4 font-mono text-xs font-bold text-[var(--text-secondary)] opacity-60"
                              dir="ltr"
                              aria-hidden="true"
                            >
                              {'{ }'}
                            </span>
                            <span
                              className="animate-float-slow absolute bottom-14 start-5 font-mono text-[11px] font-bold text-[var(--lavender-ink)] opacity-55"
                              dir="ltr"
                              aria-hidden="true"
                            >
                              =&gt;
                            </span>

                            <div className="play-ripple mt-3 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--text)] shadow-md transition-transform hover:scale-105">
                              <Play className="ms-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                            </div>

                            <div className="my-3 text-sm font-extrabold leading-tight text-[var(--text)]">
                              {cardTitle}
                            </div>

                            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1.5 text-[11px] font-bold text-[var(--text)] shadow-sm">
                              <Clock
                                className="h-3.5 w-3.5 text-[var(--brand-teal)]"
                                aria-hidden="true"
                              />
                              <span>{t('keepWatching', { time: card.time })}</span>
                            </div>
                          </button>
                        );
                      }

                      const isTilted = card.id === activeCardId;
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => setActiveCardId(card.id)}
                          className={cn(
                            'peer-card flex min-h-[210px] cursor-pointer flex-col justify-between rounded-[24px] border bg-[var(--surface)] p-4 text-start shadow-bento',
                            isTilted
                              ? 'is-tilted border-[var(--border-active)]'
                              : 'border-transparent',
                          )}
                        >
                          <div className="flex w-full items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-extrabold leading-none text-[var(--text)]">
                                {card.unit}
                              </div>
                              <div className="mb-3 text-[10px] font-semibold text-[var(--text-muted)]">
                                {pickText(card.unitLabel, lang)}
                              </div>
                              <div className="text-sm font-extrabold leading-tight text-[var(--text)]">
                                {pickText(card.name, lang)}
                              </div>
                              <div className="mt-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                                {pickText(card.role, lang)}
                              </div>
                            </div>
                            <div className="-mt-1 -me-1 h-16 w-16">
                              <ClayAvatar avatarKey={card.avatar} className="h-16 w-16" />
                            </div>
                          </div>

                          <div className="mt-3 w-full pt-2">
                            <div className="relative overflow-hidden rounded-xl bg-[var(--surface-subtle)] px-2.5 py-2">
                              <div
                                className={cn(
                                  'absolute inset-y-0 start-0 rounded-xl',
                                  card.progressWidth,
                                  card.pillTone === 'ice'
                                    ? 'bg-[var(--ice-halo-surface)]'
                                    : 'bg-[var(--butter-surface)]',
                                )}
                              />
                              <div className="relative flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="truncate text-[11px] font-bold text-[var(--text)]">
                                    {pickText(card.lesson, lang)}
                                  </div>
                                  <div className="mt-0.5 flex items-center gap-1 text-[10px] text-[var(--text-secondary)]">
                                    <Clock className="h-3 w-3" aria-hidden="true" />
                                    <span>{pickText(card.duration, lang)}</span>
                                  </div>
                                </div>
                                <WaveformSvg />
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Lesson Summary Strip */}
                  <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 shadow-sm sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--ice-halo-surface)] font-mono text-xs font-bold text-[var(--ice-halo-ink)]">
                        U{activePeer.unit}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[var(--text)]">
                          {pickText(activePeer.name, lang)} • {pickText(activePeer.role, lang)}:{' '}
                          {pickText(activePeer.lesson, lang)}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {pickText(activePeer.desc, lang)}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModal(
                          pickText(activePeer.lesson, lang),
                          `${t('unitBadge', { unit: activePeer.unit })} • ${pickText(activePeer.duration, lang)}`,
                          pickText(activePeer.desc, lang),
                          activePeer.walkthroughSnippet,
                        )
                      }
                      className="shrink-0 cursor-pointer rounded-full bg-[var(--primary)] px-3.5 py-2 text-xs font-bold text-[var(--primary-fg)] transition-all hover:bg-[var(--primary-hover)] active:scale-95"
                    >
                      {t('openUnit')}
                    </button>
                  </div>
                </div>

                {/* Right 4 cols: Mini Podium Leaderboard (matching Student Home height & style) */}
                <div className="flex h-full flex-col rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface)] p-4 shadow-bento sm:p-5 lg:col-span-4">
                  <div className="flex flex-1 flex-col gap-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Trophy
                          className="h-4 w-4 shrink-0 text-[var(--trophy-ink)]"
                          aria-hidden="true"
                        />
                        <h3 className="text-sm font-extrabold text-[var(--text)]">
                          {t('lbTitle')}
                        </h3>
                      </div>

                      <div className="inline-flex shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-0.5 text-[11px] font-bold">
                        <button
                          type="button"
                          aria-pressed={lbMode === 'week'}
                          onClick={() => setLbMode('week')}
                          className={cn(
                            'cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1 transition-colors',
                            lbMode === 'week'
                              ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
                          )}
                        >
                          {t('lbWeek')}
                        </button>
                        <button
                          type="button"
                          aria-pressed={lbMode === 'all'}
                          onClick={() => setLbMode('all')}
                          className={cn(
                            'cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1 transition-colors',
                            lbMode === 'all'
                              ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
                          )}
                        >
                          {t('lbAll')}
                        </button>
                      </div>
                    </div>

                    {/* Top-3 Visual Podium (#2 — #1 — #3) */}
                    <div
                      key={lbMode}
                      className="animate-pop grid grid-cols-3 items-end gap-2 rounded-2xl bg-[var(--surface-subtle)] p-3 text-center"
                    >
                      {podiumSlots.map(({ entry, rank, heightClass, toneClass }) => {
                        const localizedName = pickText(entry.name, lang);
                        const shortName = localizedName.split(' ')[0] || localizedName;
                        return (
                          <div key={entry.rank} className="flex min-w-0 flex-col items-center">
                            <div className="relative mb-1">
                              {rank === 1 && (
                                <Crown
                                  className="mx-auto mb-0.5 h-4 w-4 text-[var(--trophy-ink)]"
                                  aria-hidden="true"
                                />
                              )}
                              <div className="h-11 w-11 overflow-hidden rounded-full bg-[var(--surface)] p-0.5 shadow-sm">
                                <ClayAvatar avatarKey={entry.avatar} className="h-10 w-10" />
                              </div>
                            </div>
                            <div className="max-w-full truncate text-[11px] font-extrabold text-[var(--text)]">
                              {shortName}
                            </div>
                            <div className="mb-1.5 font-mono text-[10px] font-semibold text-[var(--text-secondary)]">
                              {entry.points.toLocaleString('en-US')}
                            </div>
                            <div
                              dir="ltr"
                              className={cn(
                                'flex w-full items-center justify-center rounded-t-xl border font-mono text-xs font-extrabold shadow-inner',
                                heightClass,
                                toneClass,
                              )}
                            >
                              #{rank}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Remaining Rows (#4 - #8) */}
                    <div className="flex flex-1 flex-col justify-between gap-2">
                      {restRows.map((entry, idx) => (
                        <div
                          key={`${lbMode}-${entry.rank}`}
                          className={cn(
                            'animate-row-in flex items-center justify-between gap-2 rounded-xl border px-3 py-2',
                            entry.highlight
                              ? 'border-[var(--brand-teal)] bg-[var(--ice-halo-surface)]'
                              : 'border-transparent bg-[var(--surface-subtle)]',
                          )}
                          style={{ animationDelay: `${idx * 55}ms` }}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="h-7 w-7 shrink-0 overflow-hidden rounded-full bg-[var(--surface)]">
                              <ClayAvatar avatarKey={entry.avatar} className="h-7 w-7" />
                            </span>
                            <span className="truncate text-xs font-bold text-[var(--text)]">
                              {pickText(entry.name, lang)}
                            </span>
                          </div>
                          <span
                            dir="ltr"
                            className="shrink-0 font-mono text-[10px] font-bold text-[var(--brand-teal)]"
                          >
                            #{entry.rank} • {entry.points.toLocaleString('en-US')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
