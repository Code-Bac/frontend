import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  FileCode2,
  Lightbulb,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Codo, type CodoMood, type CodoReaction } from '../../components/codo';
import { useOffscreenPause } from '../../hooks/useOffscreenPause';
import { cn } from '../../lib/utils/cn';
import { InlineCodeText } from './InlineCodeText';

export type CodoModeKey = 'explain' | 'review' | 'summarize' | 'hint';
type CustomTopicKey = 'for' | 'sql' | 'if' | 'while' | 'list' | 'html' | 'default';
type StageStatus = 'idle' | 'thinking' | 'answering';

const MODE_ORDER: CodoModeKey[] = ['explain', 'review', 'summarize', 'hint'];
const HOVER_REACTIONS: readonly CodoReaction[] = [
  'greet',
  'celebrate',
  'curious',
  'hop',
  'peek',
];

const MODE_ICONS: Record<CodoModeKey, typeof BookOpen> = {
  explain: BookOpen,
  review: FileCode2,
  summarize: Sparkles,
  hint: Compass,
};

function matchCustomTopic(question: string): CustomTopicKey {
  const q = question.toLowerCase();
  if (/\b(sql|select|where|table|database)\b|جدول|قواعد\s*البيانات/i.test(q)) {
    return 'sql';
  }
  if (/\bwhile\b|لا\s*نهائي|شرط\s*التكرار/i.test(q)) {
    return 'while';
  }
  if (/\b(for|range|loop|loops)\b|حلق|تكرار/i.test(q)) {
    return 'for';
  }
  if (/\b(list|lists|append|array)\b|قائم|قوائم/i.test(q)) {
    return 'list';
  }
  if (/\b(html|css|web|tag|button)\b|ويب|صفح|زرار/i.test(q)) {
    return 'html';
  }
  if (/\b(if|elif|else|grade)\b|شرط|تفرع|درج/i.test(q)) {
    return 'if';
  }
  return 'default';
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

interface CodoReplyBodyProps {
  activeMode: CodoModeKey;
  customTopic: CustomTopicKey | null;
}

function CodoReplyBody({ activeMode, customTopic }: CodoReplyBodyProps) {
  const { t } = useTranslation('landing');

  if (customTopic) {
    return (
      <>
        <p className="text-[var(--text)]">
          <InlineCodeText text={t(`codoBento.customReplies.${customTopic}.intro`)} />
        </p>
        <pre
          dir="ltr"
          className="code-scroll overflow-x-auto rounded-xl border border-white/10 bg-[#0B1416] p-3.5 font-mono text-xs leading-relaxed text-[#DFF3F7]"
        >
          <code>{t(`codoBento.customReplies.${customTopic}.code`)}</code>
        </pre>
      </>
    );
  }

  if (activeMode === 'explain') {
    return (
      <>
        <p className="text-[var(--text)]">
          <InlineCodeText text={t('codoBento.presets.explain.intro')} />
        </p>
        <pre
          dir="ltr"
          className="code-scroll overflow-x-auto rounded-xl border border-white/10 bg-[#0B1416] p-3.5 font-mono text-xs leading-relaxed text-[#DFF3F7]"
        >
          <code>{t('codoBento.presets.explain.code')}</code>
        </pre>
      </>
    );
  }

  if (activeMode === 'review') {
    return (
      <>
        <div className="space-y-2.5">
          <div className="rounded-xl border border-[#9EE2BD] bg-[#D6F5E3]/70 p-3 dark:border-[#224B42] dark:bg-[#112426]">
            <span className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[#166534] px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-[#1E4D3B] dark:text-[#A7F3D0]">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              <span>{t('codoBento.presets.review.wentWellLabel')}</span>
            </span>
            <p className="text-xs leading-relaxed text-[#14532D] dark:text-[#D1FAE5] sm:text-sm">
              <InlineCodeText
                text={t('codoBento.presets.review.wentWellText')}
                tokenClassName="bg-white/75 text-[#14532D] dark:bg-black/35 dark:text-[#A7F3D0]"
              />
            </p>
          </div>

          <div className="rounded-xl border border-[#E9D574] bg-[#FFF0A8]/80 p-3 dark:border-[#5C4D1E] dark:bg-[#272214]">
            <span className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[#854D0E] px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-[#4A3B12] dark:text-[#FDE68A]">
              <Lightbulb className="h-3 w-3" aria-hidden="true" />
              <span>{t('codoBento.presets.review.improveLabel')}</span>
            </span>
            <p className="text-xs leading-relaxed text-[#4A3B12] dark:text-[#FDE68A] sm:text-sm">
              <InlineCodeText
                text={t('codoBento.presets.review.improveText')}
                tokenClassName="bg-white/75 text-[#4A3B12] dark:bg-black/35 dark:text-[#FFF0A8]"
              />
            </p>
          </div>
        </div>

        <pre
          dir="ltr"
          className="code-scroll overflow-x-auto rounded-xl border border-white/10 bg-[#0B1416] p-3.5 font-mono text-xs leading-relaxed text-[#DFF3F7]"
        >
          <code>{t('codoBento.presets.review.code')}</code>
        </pre>
      </>
    );
  }

  if (activeMode === 'summarize') {
    const bullets = t('codoBento.presets.summarize.bullets', {
      returnObjects: true,
    }) as string[];

    return (
      <>
        <ul className="space-y-2 ps-1">
          {(Array.isArray(bullets) ? bullets : []).map((bullet, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-teal)]"
              />
              <span>
                <InlineCodeText text={bullet} />
              </span>
            </li>
          ))}
        </ul>

        <div className="flex items-start gap-2.5 rounded-xl border border-[#E9D574] bg-[#FFF0A8]/85 px-3.5 py-2.5 text-xs font-semibold text-[#4A3B12] dark:border-[#5C4D1E] dark:bg-[#272214] dark:text-[#FDE68A]">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#92400E] dark:text-[#FDE68A]"
            aria-hidden="true"
          />
          <div>
            <span className="me-1.5 font-extrabold">
              {t('codoBento.presets.summarize.trapLabel')}:
            </span>
            <InlineCodeText
              text={t('codoBento.presets.summarize.trapText')}
              tokenClassName="bg-white/75 text-[#4A3B12] dark:bg-black/35 dark:text-[#FFF0A8]"
            />
          </div>
        </div>
      </>
    );
  }

  const hintSteps = t('codoBento.presets.hint.steps', {
    returnObjects: true,
  }) as string[];

  return (
    <>
      <p className="font-semibold text-[var(--text)]">
        <InlineCodeText text={t('codoBento.presets.hint.intro')} />
      </p>
      <ol className="space-y-2">
        {(Array.isArray(hintSteps) ? hintSteps : []).map((step, idx) => (
          <li
            key={idx}
            className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-white/80 px-3 py-2 text-xs dark:bg-[#131F21]/90 sm:text-sm"
          >
            <span
              dir="ltr"
              className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#273E41] font-mono text-[11px] font-bold text-white"
            >
              {idx + 1}
            </span>
            <span>
              <InlineCodeText text={step} />
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

export function CodoBentoSection() {
  const { t, i18n } = useTranslation('landing');
  const isAr = i18n.language.toLowerCase().startsWith('ar');
  const inputId = useId();

  const [activeMode, setActiveMode] = useState<CodoModeKey>('explain');
  const [status, setStatus] = useState<StageStatus>('idle');
  const [isBouncing, setIsBouncing] = useState(false);
  const [sourceChecked, setSourceChecked] = useState(false);

  const [isMascotEngaged, setIsMascotEngaged] = useState(false);
  const [hoverIdx, setHoverIdx] = useState(0);

  const [draft, setDraft] = useState('');
  const [customConversation, setCustomConversation] = useState<{
    question: string;
    topic: CustomTopicKey;
  } | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  useOffscreenPause(sectionRef);
  const tiltRef = useRef<HTMLDivElement>(null);
  const tiltRafRef = useRef<number | null>(null);
  const thinkTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const bounceTimerRef = useRef<number | null>(null);
  const hoverLeaveTimerRef = useRef<number | null>(null);
  const hasEngagedOnceRef = useRef(false);
  const engagedByPointerDownRef = useRef(false);

  const clearReplyTimers = () => {
    if (thinkTimerRef.current !== null) {
      window.clearTimeout(thinkTimerRef.current);
      thinkTimerRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearReplyTimers();
      if (bounceTimerRef.current !== null) {
        window.clearTimeout(bounceTimerRef.current);
      }
      if (hoverLeaveTimerRef.current !== null) {
        window.clearTimeout(hoverLeaveTimerRef.current);
      }
      if (tiltRafRef.current !== null) {
        window.cancelAnimationFrame(tiltRafRef.current);
      }
    };
  }, []);

  const clearHoverLeaveTimer = () => {
    if (hoverLeaveTimerRef.current !== null) {
      window.clearTimeout(hoverLeaveTimerRef.current);
      hoverLeaveTimerRef.current = null;
    }
  };

  const handleMascotEnter = () => {
    clearHoverLeaveTimer();
    if (!isMascotEngaged) {
      if (status !== 'thinking') {
        if (hasEngagedOnceRef.current) {
          setHoverIdx((prev) => (prev + 1) % HOVER_REACTIONS.length);
        } else {
          hasEngagedOnceRef.current = true;
        }
      }
      setIsMascotEngaged(true);
    }
  };

  const handleMascotLeave = () => {
    engagedByPointerDownRef.current = false;
    clearHoverLeaveTimer();
    hoverLeaveTimerRef.current = window.setTimeout(() => {
      setIsMascotEngaged(false);
      hoverLeaveTimerRef.current = null;
    }, 180);
  };

  const handleMascotBlur = () => {
    engagedByPointerDownRef.current = false;
    clearHoverLeaveTimer();
    setIsMascotEngaged(false);
  };

  const handleMascotPointerDown = () => {
    if (!isMascotEngaged) {
      engagedByPointerDownRef.current = true;
    }
  };

  const handleMascotPointerCancel = () => {
    engagedByPointerDownRef.current = false;
  };

  const handleMascotTap = () => {
    clearHoverLeaveTimer();
    if (engagedByPointerDownRef.current) {
      engagedByPointerDownRef.current = false;
      if (!isMascotEngaged) {
        if (hasEngagedOnceRef.current) {
          setHoverIdx((prev) => (prev + 1) % HOVER_REACTIONS.length);
        } else {
          hasEngagedOnceRef.current = true;
        }
        setIsMascotEngaged(true);
      }
      pulseBounce();
      return;
    }
    if (isMascotEngaged || hasEngagedOnceRef.current) {
      setHoverIdx((prev) => (prev + 1) % HOVER_REACTIONS.length);
    } else {
      hasEngagedOnceRef.current = true;
    }
    setIsMascotEngaged(true);
    pulseBounce();
  };

  const pulseBounce = () => {
    if (bounceTimerRef.current !== null) {
      window.clearTimeout(bounceTimerRef.current);
      bounceTimerRef.current = null;
    }
    setIsBouncing(false);
    // Defer activation by one macrotask/frame so repeated clicks re-trigger CSS keyframe cleanly without remounting <Codo>
    bounceTimerRef.current = window.setTimeout(() => {
      setIsBouncing(true);
      bounceTimerRef.current = window.setTimeout(() => {
        setIsBouncing(false);
        bounceTimerRef.current = null;
      }, 560);
    }, 16);
  };

  const triggerSimulatedReply = () => {
    clearReplyTimers();
    setSourceChecked(false);
    pulseBounce();
    setStatus('thinking');

    thinkTimerRef.current = window.setTimeout(() => {
      setStatus('answering');
      thinkTimerRef.current = null;

      settleTimerRef.current = window.setTimeout(() => {
        setStatus('idle');
        settleTimerRef.current = null;
      }, 2400);
    }, 500);
  };

  const handleSelectMode = (mode: CodoModeKey) => {
    if (mode === activeMode && !customConversation && status !== 'thinking') {
      pulseBounce();
      return;
    }
    setCustomConversation(null);
    setActiveMode(mode);
    triggerSimulatedReply();
  };

  const handleReset = () => {
    clearReplyTimers();
    setCustomConversation(null);
    setActiveMode('explain');
    setDraft('');
    setSourceChecked(false);
    setStatus('idle');
    pulseBounce();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    const topic = matchCustomTopic(clean);
    setDraft('');
    setCustomConversation({ question: clean, topic });
    triggerSimulatedReply();
  };

  const handleStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    const stageEl = e.currentTarget;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (tiltRafRef.current !== null) {
      window.cancelAnimationFrame(tiltRafRef.current);
    }
    tiltRafRef.current = window.requestAnimationFrame(() => {
      tiltRafRef.current = null;
      const target = tiltRef.current;
      if (!target) return;
      const rect = stageEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));
      const rx = (-ny * 6).toFixed(2);
      const ry = (nx * 6).toFixed(2);
      const gx = (nx * 7).toFixed(2);
      const gy = (ny * 5).toFixed(2);
      target.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      target.style.setProperty('--codo-gaze-x', `${gx}px`);
      target.style.setProperty('--codo-gaze-y', `${gy}px`);
    });
  };

  const handleStagePointerLeave = () => {
    if (tiltRafRef.current !== null) {
      window.cancelAnimationFrame(tiltRafRef.current);
      tiltRafRef.current = null;
    }
    if (tiltRef.current) {
      tiltRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
      tiltRef.current.style.setProperty('--codo-gaze-x', '0px');
      tiltRef.current.style.setProperty('--codo-gaze-y', '0px');
    }
  };

  const codoMood: CodoMood =
    status === 'thinking' ? 'think' : status === 'answering' ? 'cheer' : 'wave';

  const hoverMessages = t('codoBento.hoverReactions', {
    returnObjects: true,
  }) as string[];
  const showSpeechBubble = isMascotEngaged && status !== 'thinking';
  const activeReaction: CodoReaction | null = showSpeechBubble
    ? (HOVER_REACTIONS[hoverIdx] ?? 'greet')
    : null;
  const activeHoverMessage = Array.isArray(hoverMessages)
    ? (hoverMessages[hoverIdx] ?? hoverMessages[0] ?? '')
    : '';

  const statusText = t(`codoBento.status.${status}`);
  const headerBadgeLabel = customConversation
    ? t('codoBento.customModeBadge')
    : t(`codoBento.modes.${activeMode}`);

  const currentQuestion = customConversation
    ? customConversation.question
    : t(`codoBento.presets.${activeMode}.question`);

  const currentSource = customConversation
    ? t(`codoBento.customReplies.${customConversation.topic}.source`)
    : t(`codoBento.presets.${activeMode}.source`);

  return (
    <section
      ref={sectionRef}
      id="codo-tutor"
      aria-labelledby="codo-bento-heading"
      className="cv-auto cv-auto--tall px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-12">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#9EE2BD] bg-[#D6F5E3] px-3.5 py-1.5 text-xs font-bold text-[#14532D] dark:border-[#224B42] dark:bg-[#112426] dark:text-[#A7F3D0]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('codoBento.badge')}</span>
          </span>
          <h2
            id="codo-bento-heading"
            className={cn(
              'mb-3 text-3xl font-extrabold text-[var(--text)] sm:text-4xl',
              !isAr && 'tracking-tight',
            )}
          >
            {t('codoBento.title')}
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {t('codoBento.subtitle')}
          </p>
        </div>

        {/* 12-Column Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-12">
          {/* Tile A: Codo Interactive Stage (Dark Bezel in both themes) */}
          <div
            onPointerMove={handleStagePointerMove}
            onPointerLeave={handleStagePointerLeave}
            className="relative flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border border-white/10 p-4 text-[#EFF4F8] shadow-bezel sm:p-6 lg:col-span-5"
            style={{
              background:
                'radial-gradient(circle at 50% 34%, #0D1B1E 0%, #060C0E 55%, #020101 100%)',
            }}
          >
            {/* Top Status Bar */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-3 py-1.5 text-xs font-bold text-[#EFF4F8]">
                <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </span>
                <span>{statusText}</span>
              </div>

              <span
                dir="ltr"
                className="inline-block [unicode-bidi:isolate] rounded-full border border-[#6EE7B7]/30 bg-[#273E41]/60 px-2.5 py-1 font-mono text-[11px] font-bold text-[#D6F5E3]"
              >
                {t('codoBento.ragBadge')}
              </span>
            </div>

            {/* Interactive Mascot Stage */}
            <div className="relative my-3 flex min-h-[285px] flex-col items-center justify-end pb-3 pt-14 sm:min-h-[315px] sm:pt-16">
              {/* Persistent live region for Floating Speech Bubble on Hover / Focus / Tap */}
              <div
                aria-live="polite"
                aria-atomic="true"
                className="pointer-events-none absolute inset-x-0 top-1 z-20 flex justify-center px-2"
              >
                {showSpeechBubble && activeHoverMessage && (
                  <div
                    key={hoverIdx}
                    data-testid="codo-speech-bubble"
                    className="codo-speech-bubble relative max-w-[92%] rounded-2xl border border-[#6EE7B7]/75 bg-white px-3.5 py-2 text-center text-xs font-extrabold leading-snug text-[#020101] shadow-[0_14px_34px_-10px_rgba(110,231,183,0.5)] sm:max-w-[88%] sm:px-4 sm:py-2.5 sm:text-sm"
                  >
                    <InlineCodeText
                      text={activeHoverMessage}
                      tokenClassName="bg-[#DFF3F7] text-[#273E41] border border-[#B6E0E9]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1.5 start-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b border-[#6EE7B7]/75 bg-white rtl:translate-x-1/2"
                    />
                  </div>
                )}
              </div>

              {/* Soft radial mint/teal floor glow */}
              <div
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute bottom-3 h-20 w-56 rounded-full blur-2xl transition-all duration-500',
                  status === 'thinking' || status === 'answering' || showSpeechBubble
                    ? 'scale-110 opacity-90'
                    : 'scale-100 opacity-55',
                )}
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(110, 231, 183, 0.44) 0%, rgba(39, 62, 65, 0.35) 55%, transparent 78%)',
                }}
              />

              <div
                ref={tiltRef}
                data-testid="codo-mascot-tilt"
                className="relative z-10 transition-transform duration-200 ease-out"
                style={{ transform: 'perspective(900px) rotateX(0deg) rotateY(0deg)' }}
              >
                <button
                  type="button"
                  onPointerDown={handleMascotPointerDown}
                  onPointerCancel={handleMascotPointerCancel}
                  onClick={handleMascotTap}
                  onMouseEnter={handleMascotEnter}
                  onMouseLeave={handleMascotLeave}
                  onFocus={handleMascotEnter}
                  onBlur={handleMascotBlur}
                  aria-label={t('codoBento.mascotInteractLabel')}
                  className={cn(
                    'cursor-pointer rounded-3xl bg-transparent p-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DFF3F7]',
                    isBouncing && 'codo-react-bounce',
                  )}
                >
                  <Codo
                    size="hero"
                    mood={codoMood}
                    reaction={activeReaction}
                    showGlyphs
                    interactive
                    loading="lazy"
                    className="codo-bento-mascot"
                  />
                </button>
              </div>
            </div>

            {/* Bottom Mode Selector (4 compact pills) */}
            <div
              role="group"
              aria-label={t('codoBento.modeGroupLabel')}
              className="relative z-10 grid grid-cols-2 gap-2"
            >
              {MODE_ORDER.map((mode) => {
                const Icon = MODE_ICONS[mode];
                const isSelected = !customConversation && activeMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectMode(mode)}
                    className={cn(
                      'inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border px-2.5 py-2 text-[11px] font-bold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFF3F7] sm:gap-2 sm:px-3 sm:text-xs',
                      isSelected
                        ? 'border-[#6EE7B7]/65 bg-[#273E41] text-white shadow-[0_6px_20px_-6px_rgba(110,231,183,0.45)]'
                        : 'border-white/12 bg-white/6 text-[#C4CFCE] hover:border-white/25 hover:bg-white/12 hover:text-white',
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[#6EE7B7]" aria-hidden="true" />
                    <span>{t(`codoBento.modes.${mode}`)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tile B: Live Interactive Codo Chat Playground */}
          <div className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-white shadow-bento dark:bg-[#131F21] lg:col-span-7">
            {/* Dark Bezel Mini-Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#020101] px-4 py-3 text-[#EFF4F8] sm:px-5">
              <div className="flex flex-wrap items-center gap-2">
                <Codo size="xs" mood={codoMood} />
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                  <span dir="ltr" className="inline-block [unicode-bidi:isolate] font-mono">
                    {t('codoBento.chatHeaderBrand')}
                  </span>
                  <span aria-hidden="true" className="text-white/40">
                    ·
                  </span>
                  <span>{t('codoBento.chatHeaderName')}</span>
                </span>
                <span
                  data-testid="codo-header-mode-badge"
                  className="rounded-full border border-[#6EE7B7]/35 bg-[#273E41] px-2.5 py-0.5 text-[11px] font-bold text-[#D6F5E3]"
                >
                  {headerBadgeLabel}
                </span>
              </div>

              <button
                type="button"
                onClick={handleReset}
                aria-label={t('codoBento.resetAria')}
                className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-bold text-[#C4CFCE] transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFF3F7]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('codoBento.resetBtn')}</span>
              </button>
            </div>

            {/* Interactive Chat Body */}
            <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-6">
              <div className="space-y-4">
                {/* User Message Bubble */}
                <div className="flex justify-end">
                  <div className="max-w-[92%] break-words rounded-2xl rounded-ee-md bg-[#273E41] px-4 py-3 text-sm font-semibold leading-relaxed text-white shadow-sm sm:max-w-[85%]">
                    <InlineCodeText
                      text={currentQuestion}
                      tokenClassName="bg-black/30 text-[#DFF3F7] border border-white/15"
                    />
                  </div>
                </div>

                {/* Typing Indicator OR Codo Reply Card */}
                {status === 'thinking' ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center gap-3 rounded-2xl border border-[#CBE8E4] bg-[#F2FAF9] px-4 py-4 text-xs font-bold text-[#273E41] dark:border-[#214147] dark:bg-[#102124] dark:text-[#DFF3F7]"
                  >
                    <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                      <span className="codo-typing-dot h-2 w-2 rounded-full bg-emerald-500" />
                      <span className="codo-typing-dot codo-typing-dot--2 h-2 w-2 rounded-full bg-emerald-500" />
                      <span className="codo-typing-dot codo-typing-dot--3 h-2 w-2 rounded-full bg-emerald-500" />
                    </span>
                    <span>{t('codoBento.thinkingLabel')}</span>
                  </div>
                ) : (
                  <div className="space-y-3 rounded-2xl rounded-es-md border border-[#CBE8E4] bg-[#F2FAF9] p-4 text-sm leading-relaxed text-[var(--text)] dark:border-[#214147] dark:bg-[#102124]">
                    <CodoReplyBody
                      activeMode={activeMode}
                      customTopic={customConversation?.topic ?? null}
                    />

                    {/* Clickable Source Citation Pill */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#CBE8E4]/80 pt-3 dark:border-[#214147]">
                      <button
                        type="button"
                        aria-pressed={sourceChecked}
                        onClick={() => setSourceChecked((prev) => !prev)}
                        className={cn(
                          'inline-flex min-h-8 max-w-full cursor-pointer items-center gap-1.5 rounded-2xl border px-3 py-1.5 text-start text-[11px] font-bold leading-snug transition-colors',
                          sourceChecked
                            ? 'border-[#166534] bg-[#D6F5E3] text-[#14532D] dark:border-[#6EE7B7]/60 dark:bg-[#112426] dark:text-[#A7F3D0]'
                            : 'border-[var(--border-teal-subtle)] bg-white text-[var(--brand-teal)] hover:bg-[#DFF3F7]/70 dark:bg-[#131F21] dark:hover:bg-[#1A2E31]',
                        )}
                      >
                        {sourceChecked ? (
                          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {t('codoBento.sourceLabel')}:{' '}
                          <InlineCodeText text={currentSource} variant="inline" />
                        </span>
                      </button>

                      {sourceChecked && (
                        <span className="text-[11px] font-bold text-[#166534] dark:text-[#6EE7B7]">
                          {t('codoBento.sourceActiveHint')}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Interactive Quick-Try Input Bar & Inline Register CTA */}
              <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                  <label htmlFor={inputId} className="sr-only">
                    {t('codoBento.inputLabel')}
                  </label>
                  <input
                    id={inputId}
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={t('codoBento.inputPlaceholder')}
                    className="min-h-11 min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-teal)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] sm:text-sm"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || status === 'thinking'}
                    className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#273E41] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#324F53] disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm"
                  >
                    <Send className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t('codoBento.sendBtn')}</span>
                  </button>
                </form>

                <div className="flex justify-end">
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--brand-teal)] underline-offset-4 transition-colors hover:underline"
                  >
                    {t('codoBento.fullCta')}
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bento Feature Strip (3 Equal Tiles across 12 cols) */}
          <article className="flex flex-col justify-between gap-3 rounded-3xl border border-[#E3B8F5] bg-[#F3D4FE] p-5 shadow-bento dark:border-[#493257] dark:bg-[#231A29] sm:p-6 lg:col-span-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/80 text-[#273E41] dark:bg-white/10 dark:text-[#F3D4FE]">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-extrabold text-[#020101] dark:text-[#F3D4FE]">
                {t('codoBento.features.citations.title')}
              </h3>
              <p className="text-xs leading-relaxed text-[#3E2C47] dark:text-[#DEC8EA] sm:text-sm">
                {t('codoBento.features.citations.body')}
              </p>
            </div>
          </article>

          <article className="flex flex-col justify-between gap-3 rounded-3xl border border-[#E9D574] bg-[#FFF0A8] p-5 shadow-bento dark:border-[#5C4D1E] dark:bg-[#272214] sm:p-6 lg:col-span-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/80 text-[#854D0E] dark:bg-white/10 dark:text-[#FFF0A8]">
              <FileCode2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-extrabold text-[#020101] dark:text-[#FFF0A8]">
                {t('codoBento.features.review.title')}
              </h3>
              <p className="text-xs leading-relaxed text-[#4A3B12] dark:text-[#E8DBAA] sm:text-sm">
                {t('codoBento.features.review.body')}
              </p>
            </div>
          </article>

          <article className="flex flex-col justify-between gap-3 rounded-3xl border border-[#B6E0E9] bg-[#DFF3F7] p-5 shadow-bento dark:border-[#254952] dark:bg-[#122529] sm:p-6 lg:col-span-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/80 text-[#273E41] dark:bg-white/10 dark:text-[#DFF3F7]">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-extrabold text-[#020101] dark:text-[#DFF3F7]">
                {t('codoBento.features.summary.title')}
              </h3>
              <p className="text-xs leading-relaxed text-[#273E41] dark:text-[#B8D7DE] sm:text-sm">
                {t('codoBento.features.summary.body')}
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
