import { useEffect, useId, useState, type CSSProperties } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  CloudRain,
  Coffee,
  Headphones,
  Moon,
  Music,
  Pause,
  Play,
  Radio,
  RotateCcw,
  SkipForward,
  Sparkles,
  Square,
  Target,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, Chip, ProgressBar, Switch } from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import {
  SOUND_TRACKS,
  formatClock,
  getTrackMeta,
  type SoundCategory,
  type SoundTrackMeta,
} from '../focus/soundCatalog';
import type { TimerMode, TimerPhase } from '../focus/studyFocusTypes';
import { preloadStudyAudioEngine } from '../focus/StudyFocusContext';
import { useStudyFocus } from '../focus/useStudyFocus';

const SLEEP_PRESET_MINUTES = [15, 30, 45, 60] as const;
const DAILY_GOAL_OPTIONS = [30, 60, 90, 120] as const;
const QUICK_TOPIC_KEYS = ['python', 'web', 'sql', 'security'] as const;

const RING_RADIUS = 104;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatSessionTime(iso: string, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale.startsWith('ar') ? 'ar-EG' : 'en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function TrackIcon({ name, className }: { name: SoundTrackMeta['iconName']; className?: string }) {
  switch (name) {
    case 'music':
      return <Music className={className} aria-hidden="true" />;
    case 'cloud-rain':
      return <CloudRain className={className} aria-hidden="true" />;
    case 'waves':
      return <Waves className={className} aria-hidden="true" />;
    case 'coffee':
      return <Coffee className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'wind':
      return <Wind className={className} aria-hidden="true" />;
    case 'moon':
      return <Moon className={className} aria-hidden="true" />;
    case 'radio':
      return <Radio className={className} aria-hidden="true" />;
  }
}

function EqualizerBars() {
  return (
    <span className="inline-flex h-4 items-end gap-[2.5px]" aria-hidden="true">
      <span className="eq-bar h-2 w-[3px] rounded-full bg-current" />
      <span className="eq-bar h-3.5 w-[3px] rounded-full bg-current" />
      <span className="eq-bar h-2.5 w-[3px] rounded-full bg-current" />
      <span className="eq-bar h-3 w-[3px] rounded-full bg-current" />
    </span>
  );
}

function getRingStrokeColor(phase: TimerPhase): string {
  if (phase === 'sleep') return 'var(--lavender-card)';
  if (phase === 'shortBreak' || phase === 'longBreak') return 'var(--butter-pill)';
  return 'var(--ice-halo)';
}

export function FocusStudioPage() {
  const { t, i18n } = useTranslation('student');
  const volumeSliderId = useId();
  const goalInputId = useId();
  const customFocusId = useId();
  const customBreakId = useId();
  const autoBreakSwitchId = useId();
  const chimeSwitchId = useId();

  const {
    mode,
    phase,
    totalSeconds,
    remainingSeconds,
    isRunning,
    completedRounds,
    studyGoal,
    autoStartBreak,
    chimeEnabled,
    sleepMinutes,
    customFocusMinutes,
    customBreakMinutes,
    setMode,
    toggleRunning,
    resetTimer,
    skipPhase,
    setStudyGoal,
    setAutoStartBreak,
    setChimeEnabled,
    setSleepMinutes,
    setCustomDurations,
    activeTrackId,
    volume,
    muted,
    isFadingOut,
    selectTrack,
    stopAudio,
    setVolume,
    toggleMuted,
    todaySessions,
    todayMinutes,
    dailyGoalMinutes,
    setDailyGoalMinutes,
  } = useStudyFocus();

  const [soundCategory, setSoundCategory] = useState<SoundCategory>(() => {
    const activeMeta = getTrackMeta(activeTrackId);
    if (activeMeta) return activeMeta.category;
    return mode === 'sleep' ? 'sleep' : 'focus';
  });

  const [focusDraft, setFocusDraft] = useState(() => String(customFocusMinutes));
  const [breakDraft, setBreakDraft] = useState(() => String(customBreakMinutes));
  const isSilent = muted || volume === 0;

  useEffect(() => {
    preloadStudyAudioEngine();
  }, []);

  // Spacebar toggles play/pause when not typing in an input or button
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        tag === 'BUTTON' ||
        tag === 'A' ||
        target?.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      toggleRunning();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleRunning]);

  const handleModeSelect = (nextMode: TimerMode) => {
    setMode(nextMode);
    if (nextMode === 'sleep') {
      setSoundCategory('sleep');
    } else if (soundCategory === 'sleep' && !activeTrackId) {
      setSoundCategory('focus');
    }
  };

  const progressFraction =
    totalSeconds > 0
      ? Math.min(1, Math.max(0, (totalSeconds - remainingSeconds) / totalSeconds))
      : 0;
  const dashOffset = RING_CIRCUMFERENCE * (1 - progressFraction);
  const dailyProgressPct = Math.min(100, Math.round((todayMinutes / dailyGoalMinutes) * 100));

  const visibleTracks = SOUND_TRACKS.filter((track) => track.category === soundCategory);
  const activeTrackMeta = getTrackMeta(activeTrackId);

  const modes: Array<{ id: TimerMode; label: string; hint: string }> = [
    { id: 'pomodoro', label: t('focus.modes.pomodoro'), hint: '25 / 5' },
    { id: 'deep', label: t('focus.modes.deep'), hint: '50 / 10' },
    { id: 'sleep', label: t('focus.modes.sleep'), hint: `${sleepMinutes}m` },
    {
      id: 'custom',
      label: t('focus.modes.custom'),
      hint: `${customFocusMinutes}/${customBreakMinutes}`,
    },
  ];

  const sliderStyle = {
    '--slider-progress': `${muted ? 0 : volume}%`,
  } as CSSProperties;

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <header className="flex flex-col justify-between gap-3 rounded-[26px] border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4 shadow-bento sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--lavender-surface)] text-[var(--lavender-ink)]">
              <Headphones className="h-4 w-4" aria-hidden="true" />
            </span>
            <h1 className="text-xl font-extrabold tracking-tight text-[var(--text)] sm:text-2xl">
              {t('focus.title')}
            </h1>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
            {t('focus.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Chip
            variant="ice"
            size="md"
            icon={<Clock className="h-3.5 w-3.5" aria-hidden="true" />}
            className="whitespace-nowrap tabular-nums"
          >
            {t('focus.todayBadge', { done: todayMinutes, goal: dailyGoalMinutes })}
          </Chip>
          {activeTrackId && (
            <Chip
              variant={activeTrackMeta?.category === 'sleep' ? 'lavender' : 'butter'}
              size="md"
              className="whitespace-nowrap"
            >
              <span className={cn('inline-flex items-center gap-1.5', !isSilent && 'is-playing')}>
                <EqualizerBars />
                <span>{t(`focus.tracks.${activeTrackId}.title`)}</span>
              </span>
            </Chip>
          )}
        </div>
      </header>

      {/* Main Bento Grid: Timer Hero (7 cols) + Focus & Sleep Sounds (5 cols) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* 1. Dark Bezel Study & Sleep Timer Card */}
        <section
          aria-label={t('focus.timerSectionLabel')}
          className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[var(--bezel-border)] bg-[var(--bezel)] p-5 text-[var(--text-on-bezel)] shadow-bezel sm:p-6 xl:col-span-7"
        >
          {/* Mode Selector Tabs */}
          <div
            role="tablist"
            aria-label={t('focus.modeSelectorLabel')}
            className="grid grid-cols-2 gap-2 rounded-2xl bg-white/5 p-1.5 sm:grid-cols-4"
          >
            {modes.map((item) => {
              const selected = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleModeSelect(item.id)}
                  className={cn(
                    'flex cursor-pointer flex-col items-center justify-center rounded-xl px-3 py-2 text-center transition-all',
                    selected
                      ? 'bg-[var(--child-of-light)] text-[var(--vantablack)] shadow-sm'
                      : 'text-[var(--text-muted-on-bezel)] hover:bg-white/10 hover:text-[var(--text-on-bezel)]',
                  )}
                >
                  <span className="text-xs font-extrabold">{item.label}</span>
                  <span
                    className={cn(
                      'mt-0.5 font-mono text-[10px] font-bold',
                      selected ? 'text-[var(--brand-teal)]' : 'opacity-70',
                    )}
                    dir="ltr"
                  >
                    {item.hint}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Phase Badge + Pomodoro Round Dots */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold',
                phase === 'sleep'
                  ? 'bg-[var(--lavender-card)]/20 text-[var(--lavender-card)]'
                  : phase === 'focus'
                    ? 'bg-[var(--ice-halo)]/15 text-[var(--ice-halo)]'
                    : 'bg-[var(--butter-pill)]/20 text-[var(--butter-pill)]',
              )}
            >
              {phase === 'sleep' ? (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Target className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{t(`focus.phases.${phase}`)}</span>
            </span>

            {mode === 'pomodoro' && (
              <div
                className="flex items-center gap-1.5"
                aria-label={t('focus.roundProgress', {
                  current: phase === 'longBreak' ? 4 : completedRounds % 4,
                  total: 4,
                })}
              >
                <span className="text-[11px] font-semibold text-[var(--text-muted-on-bezel)]">
                  {t('focus.roundsLabel')}
                </span>
                {[0, 1, 2, 3].map((idx) => {
                  const filled = phase === 'longBreak' ? true : idx < completedRounds % 4;
                  return (
                    <span
                      key={idx}
                      className={cn(
                        'h-2.5 w-2.5 rounded-full transition-colors',
                        filled ? 'bg-[var(--butter-pill)]' : 'bg-white/20',
                      )}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Circular SVG Countdown Ring */}
          <div className="my-5 flex flex-col items-center justify-center">
            <div className="relative flex h-60 w-60 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 240 240" aria-hidden="true">
                <circle
                  cx="120"
                  cy="120"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="12"
                />
                <circle
                  cx="120"
                  cy="120"
                  r={RING_RADIUS}
                  fill="none"
                  stroke={getRingStrokeColor(phase)}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset,stroke] duration-300 ease-out"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span
                  className="font-mono text-5xl font-extrabold tracking-tight text-[var(--text-on-bezel)] tabular-nums"
                  dir="ltr"
                  aria-live="off"
                >
                  {formatClock(remainingSeconds)}
                </span>
                <span className="mt-1.5 text-xs font-semibold text-[var(--text-muted-on-bezel)]">
                  {isFadingOut
                    ? t('focus.status.fadingOut')
                    : isRunning
                      ? t('focus.status.running')
                      : t('focus.status.paused')}
                </span>
              </div>
            </div>

            {/* Primary Controls */}
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={resetTimer}
                aria-label={t('focus.controls.reset')}
                title={t('focus.controls.reset')}
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-[var(--text-on-bezel)] transition-colors hover:bg-white/20 active:scale-95"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={toggleRunning}
                className="inline-flex min-h-12 min-w-[164px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--child-of-light)] px-7 py-3 text-sm font-extrabold text-[var(--vantablack)] shadow-lifted transition-all hover:bg-[var(--ice-halo)] active:scale-95"
              >
                {isRunning ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                    <span>{t('focus.controls.pause')}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    <span>{t('focus.controls.start')}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={skipPhase}
                aria-label={t('focus.controls.skip')}
                title={t('focus.controls.skip')}
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-[var(--text-on-bezel)] transition-colors hover:bg-white/20 active:scale-95"
              >
                <SkipForward className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Mode-Specific Controls: Sleep chips OR Custom inputs OR Study Goal input */}
          <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
            {mode === 'sleep' ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--lavender-card)]">
                    {t('focus.sleep.durationLabel')}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted-on-bezel)]">
                    {t('focus.sleep.autoFadeNote')}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {SLEEP_PRESET_MINUTES.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setSleepMinutes(mins)}
                      aria-pressed={sleepMinutes === mins}
                      className={cn(
                        'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold tabular-nums transition-colors',
                        sleepMinutes === mins
                          ? 'bg-[var(--lavender-card)] text-[var(--vantablack)]'
                          : 'bg-white/10 text-[var(--text-on-bezel)] hover:bg-white/20',
                      )}
                    >
                      {t('common.minutes', { count: mins })}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {mode === 'custom' && (
                  <div className="grid grid-cols-2 gap-3 pb-1">
                    <div>
                      <label
                        htmlFor={customFocusId}
                        className="mb-1 block text-[11px] font-bold text-[var(--text-muted-on-bezel)]"
                      >
                        {t('focus.custom.focusMinutes')}
                      </label>
                      <input
                        id={customFocusId}
                        type="number"
                        min={5}
                        max={120}
                        value={focusDraft}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setFocusDraft(raw);
                          if (raw.trim() === '') return;
                          const val = Number(raw);
                          if (Number.isInteger(val) && val >= 5 && val <= 120) {
                            setCustomDurations(val, customBreakMinutes);
                          }
                        }}
                        onBlur={() => {
                          const trimmed = focusDraft.trim();
                          const parsed = Number(trimmed);
                          const clamped =
                            trimmed !== '' && Number.isFinite(parsed)
                              ? Math.max(5, Math.min(120, Math.round(parsed)))
                              : customFocusMinutes;
                          setCustomDurations(clamped, customBreakMinutes);
                          setFocusDraft(String(clamped));
                        }}
                        className="w-full rounded-xl border border-[var(--bezel-input-border)] bg-[var(--bezel-input-bg)] px-3 py-1.5 font-mono text-sm font-bold text-[var(--text-on-bezel)] focus:border-[var(--ice-halo)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={customBreakId}
                        className="mb-1 block text-[11px] font-bold text-[var(--text-muted-on-bezel)]"
                      >
                        {t('focus.custom.breakMinutes')}
                      </label>
                      <input
                        id={customBreakId}
                        type="number"
                        min={1}
                        max={30}
                        value={breakDraft}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setBreakDraft(raw);
                          if (raw.trim() === '') return;
                          const val = Number(raw);
                          if (Number.isInteger(val) && val >= 1 && val <= 30) {
                            setCustomDurations(customFocusMinutes, val);
                          }
                        }}
                        onBlur={() => {
                          const trimmed = breakDraft.trim();
                          const parsed = Number(trimmed);
                          const clamped =
                            trimmed !== '' && Number.isFinite(parsed)
                              ? Math.max(1, Math.min(30, Math.round(parsed)))
                              : customBreakMinutes;
                          setCustomDurations(customFocusMinutes, clamped);
                          setBreakDraft(String(clamped));
                        }}
                        className="w-full rounded-xl border border-[var(--bezel-input-border)] bg-[var(--bezel-input-bg)] px-3 py-1.5 font-mono text-sm font-bold text-[var(--text-on-bezel)] focus:border-[var(--ice-halo)] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor={goalInputId}
                    className="mb-1.5 block text-xs font-bold text-[var(--text-muted-on-bezel)]"
                  >
                    {t('focus.goalLabel')}
                  </label>
                  <input
                    id={goalInputId}
                    type="text"
                    value={studyGoal}
                    onChange={(e) => setStudyGoal(e.target.value)}
                    placeholder={t('focus.goalPlaceholder')}
                    maxLength={80}
                    className="w-full rounded-xl border border-[var(--bezel-input-border)] bg-[var(--bezel-input-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--text-on-bezel)] placeholder:text-[var(--text-muted-on-bezel)]/70 focus:border-[var(--ice-halo)] focus:outline-none sm:text-sm"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {QUICK_TOPIC_KEYS.map((key) => {
                      const topicText = t(`focus.quickTopics.${key}`);
                      const isSelected = studyGoal === topicText;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setStudyGoal(topicText)}
                          className={cn(
                            'cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors',
                            isSelected
                              ? 'bg-[var(--ice-halo)] text-[var(--vantablack)]'
                              : 'bg-white/10 text-[var(--text-muted-on-bezel)] hover:bg-white/20 hover:text-[var(--text-on-bezel)]',
                          )}
                        >
                          {topicText}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* Quick Timer Settings */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
              {mode !== 'sleep' && (
                <div className="flex items-center gap-2.5">
                  <Switch
                    id={autoBreakSwitchId}
                    tone="bezel"
                    checked={autoStartBreak}
                    onCheckedChange={setAutoStartBreak}
                  />
                  <label
                    htmlFor={autoBreakSwitchId}
                    className="cursor-pointer text-xs font-semibold text-[var(--text-muted-on-bezel)]"
                  >
                    {t('focus.settings.autoStartBreak')}
                  </label>
                </div>
              )}

              <div className="flex items-center gap-2.5">
                <Switch
                  id={chimeSwitchId}
                  tone="bezel"
                  checked={chimeEnabled}
                  onCheckedChange={setChimeEnabled}
                />
                <label
                  htmlFor={chimeSwitchId}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--text-muted-on-bezel)]"
                >
                  <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('focus.settings.chime')}</span>
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Focus & Sleep Soundscapes Panel (Single-Track Selection) */}
        <section
          aria-label={t('focus.audio.sectionLabel')}
          className="flex flex-col justify-between rounded-[28px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-bento sm:p-6 xl:col-span-5"
        >
          <div className="space-y-4">
            {/* Header + Stop Button */}
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[var(--text)] sm:text-lg">
                  {t('focus.audio.title')}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {t('focus.audio.subtitle')}
                </p>
              </div>
              {activeTrackId && (
                <Button variant="ghost" size="sm" onClick={stopAudio}>
                  <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                  <span>{t('focus.audio.stop')}</span>
                </Button>
              )}
            </div>

            {/* Category Tabs: Focus Sounds vs Sleep Sounds */}
            <div
              role="tablist"
              aria-label={t('focus.audio.categoryLabel')}
              className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--surface-subtle)] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={soundCategory === 'focus'}
                onClick={() => setSoundCategory('focus')}
                className={cn(
                  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-all',
                  soundCategory === 'focus'
                    ? 'bg-[var(--primary)] text-[var(--primary-fg)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
                )}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('focus.audio.tabs.focus')}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={soundCategory === 'sleep'}
                onClick={() => setSoundCategory('sleep')}
                className={cn(
                  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-all',
                  soundCategory === 'sleep'
                    ? 'bg-[var(--primary)] text-[var(--primary-fg)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
                )}
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('focus.audio.tabs.sleep')}</span>
              </button>
            </div>

            {/* Master Volume Control (Native accessible range slider) */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleMuted}
                  aria-label={isSilent ? t('focus.audio.unmute') : t('focus.audio.mute')}
                  title={isSilent ? t('focus.audio.unmute') : t('focus.audio.mute')}
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--surface)] text-[var(--text)] shadow-xs transition-colors hover:bg-[var(--ice-halo-surface)]"
                >
                  {isSilent ? (
                    <VolumeX className="h-4 w-4 text-[var(--danger-ink)]" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <label htmlFor={volumeSliderId} className="text-[var(--text-secondary)]">
                      {t('focus.audio.volume')}
                    </label>
                    <span className="font-mono text-[var(--text)] tabular-nums" dir="ltr">
                      {muted ? '0%' : `${volume}%`}
                    </span>
                  </div>
                  <input
                    id={volumeSliderId}
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={muted ? 0 : volume}
                    aria-valuetext={`${muted ? 0 : volume}%`}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    style={sliderStyle}
                    className="focus-range"
                  />
                </div>
              </div>
            </div>

            {/* Single-Track Sound Cards */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-1">
              {visibleTracks.map((track) => {
                const isActive = activeTrackId === track.id;
                const activeToneClass =
                  track.tone === 'ice'
                    ? 'border-[var(--brand-teal)] bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]'
                    : track.tone === 'butter'
                      ? 'border-[var(--butter-border)] bg-[var(--butter-surface)] text-[var(--butter-ink)]'
                      : 'border-[var(--lavender-border)] bg-[var(--lavender-surface)] text-[var(--lavender-ink)]';

                return (
                  <button
                    key={track.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => selectTrack(track.id)}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-start transition-all hover:-translate-y-0.5',
                      isActive
                        ? cn(activeToneClass, 'shadow-sm')
                        : 'border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border-active)] hover:bg-[var(--surface-subtle)]',
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={cn(
                          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                          isActive
                            ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                            : 'bg-[var(--surface-subtle)] text-[var(--brand-teal)]',
                        )}
                      >
                        <TrackIcon name={track.iconName} className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-sm font-extrabold">
                            {t(`focus.tracks.${track.id}.title`)}
                          </span>
                          {track.headphonesHint && (
                            <span className="rounded-full bg-black/5 px-2 py-0.5 text-[10px] font-bold dark:bg-white/10">
                              {t('focus.audio.headphonesTip')}
                            </span>
                          )}
                        </div>
                        <p
                          className={cn(
                            'mt-0.5 truncate text-xs',
                            isActive ? 'opacity-85' : 'text-[var(--text-secondary)]',
                          )}
                        >
                          {t(`focus.tracks.${track.id}.desc`)}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isActive ? (
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--text)] shadow-xs',
                            !isSilent && 'is-playing',
                          )}
                        >
                          <EqualizerBars />
                          <span>{t('focus.audio.playing')}</span>
                        </span>
                      ) : (
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--text-secondary)]">
                          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-4 rounded-xl bg-[var(--surface-subtle)] px-3 py-2 text-[11px] font-medium text-[var(--text-muted)]">
            {t('focus.audio.backgroundHint')}
          </p>
        </section>
      </div>

      {/* 3. Today's Study Progress & Completed Sessions Log */}
      <section
        aria-label={t('focus.log.sectionLabel')}
        className="grid grid-cols-1 gap-5 rounded-[28px] border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-bento sm:p-6 lg:grid-cols-12"
      >
        <div className="space-y-3 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[var(--text)]">
              {t('focus.log.dailyGoalTitle')}
            </h2>
            <span className="font-mono text-sm font-extrabold text-[var(--brand-teal)]" dir="ltr">
              {dailyProgressPct}%
            </span>
          </div>

          <ProgressBar
            value={dailyProgressPct}
            tone={dailyProgressPct >= 100 ? 'butter' : 'ice'}
            label={t('focus.log.dailyGoalTitle')}
          />

          <p className="text-xs text-[var(--text-secondary)]">
            {t('focus.log.summary', {
              sessions: todaySessions.length,
              minutes: todayMinutes,
              goal: dailyGoalMinutes,
            })}
          </p>

          <div className="pt-1">
            <span className="mb-1.5 block text-[11px] font-bold text-[var(--text-muted)]">
              {t('focus.log.changeGoal')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {DAILY_GOAL_OPTIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDailyGoalMinutes(mins)}
                  aria-pressed={dailyGoalMinutes === mins}
                  className={cn(
                    'cursor-pointer rounded-full px-3 py-1 text-xs font-bold tabular-nums transition-colors',
                    dailyGoalMinutes === mins
                      ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]',
                  )}
                >
                  {t('common.minutes', { count: mins })}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-4 lg:col-span-7 lg:border-s lg:border-t-0 lg:ps-6 lg:pt-0">
          <h3 className="mb-3 text-sm font-extrabold text-[var(--text)]">
            {t('focus.log.recentTitle')}
          </h3>

          {todaySessions.length === 0 ? (
            <div className="flex items-center gap-3 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-subtle)] p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--butter-surface)] text-[var(--butter-ink)]">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-[var(--text)]">{t('focus.log.emptyTitle')}</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {t('focus.log.emptyBody')}
                </p>
              </div>
            </div>
          ) : (
            <ul className="max-h-48 space-y-2 overflow-y-auto pe-1 code-scroll">
              {todaySessions.map((session) => (
                <li
                  key={session.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[var(--success-ink)]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[var(--text)]">
                        {session.goal}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {t(`focus.modes.${session.mode}`)} •{' '}
                        {formatSessionTime(session.completedAt, i18n.language)}
                      </p>
                    </div>
                  </div>
                  <Chip variant="success" className="whitespace-nowrap tabular-nums">
                    +{t('common.minutes', { count: session.minutes })}
                  </Chip>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
