import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../app/providers/AuthProvider';
import { useToast } from '../../../app/providers/ToastProvider';
import type { SoundTrackId } from './soundCatalog';
import type { StudyAudioEngine } from './studyAudioEngine';
import {
  StudyFocusConfigContext,
  StudyFocusTimerContext,
  type FocusSessionRecord,
  type StudyFocusConfigValue,
  type StudyFocusTimerValue,
  type TimerMode,
  type TimerPhase,
} from './studyFocusTypes';

const POMODORO_FOCUS_MIN = 25;
const POMODORO_SHORT_BREAK_MIN = 5;
const POMODORO_LONG_BREAK_MIN = 15;
const DEEP_FOCUS_MIN = 50;
const DEEP_BREAK_MIN = 10;

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getSessionsStorageKey(userId: string): string {
  return `codebac.focus.sessions.${userId}.${getTodayIsoDate()}`;
}

function getPrefsStorageKey(userId: string): string {
  return `codebac.focus.prefs.${userId}`;
}

interface StoredPrefs {
  dailyGoalMinutes: number;
  volume: number;
  autoStartBreak: boolean;
  chimeEnabled: boolean;
  customFocusMinutes: number;
  customBreakMinutes: number;
  sleepMinutes: number;
}

const DEFAULT_PREFS: StoredPrefs = {
  dailyGoalMinutes: 60,
  volume: 65,
  autoStartBreak: false,
  chimeEnabled: true,
  customFocusMinutes: 35,
  customBreakMinutes: 10,
  sleepMinutes: 30,
};

function readPrefs(userId: string): StoredPrefs {
  try {
    const raw = window.localStorage.getItem(getPrefsStorageKey(userId));
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
    return {
      dailyGoalMinutes:
        typeof parsed.dailyGoalMinutes === 'number' && parsed.dailyGoalMinutes >= 15
          ? parsed.dailyGoalMinutes
          : DEFAULT_PREFS.dailyGoalMinutes,
      volume:
        typeof parsed.volume === 'number' && parsed.volume >= 0 && parsed.volume <= 100
          ? parsed.volume
          : DEFAULT_PREFS.volume,
      autoStartBreak:
        typeof parsed.autoStartBreak === 'boolean'
          ? parsed.autoStartBreak
          : DEFAULT_PREFS.autoStartBreak,
      chimeEnabled:
        typeof parsed.chimeEnabled === 'boolean' ? parsed.chimeEnabled : DEFAULT_PREFS.chimeEnabled,
      customFocusMinutes:
        typeof parsed.customFocusMinutes === 'number' &&
        parsed.customFocusMinutes >= 5 &&
        parsed.customFocusMinutes <= 120
          ? parsed.customFocusMinutes
          : DEFAULT_PREFS.customFocusMinutes,
      customBreakMinutes:
        typeof parsed.customBreakMinutes === 'number' &&
        parsed.customBreakMinutes >= 1 &&
        parsed.customBreakMinutes <= 30
          ? parsed.customBreakMinutes
          : DEFAULT_PREFS.customBreakMinutes,
      sleepMinutes:
        typeof parsed.sleepMinutes === 'number' &&
        parsed.sleepMinutes >= 5 &&
        parsed.sleepMinutes <= 120
          ? parsed.sleepMinutes
          : DEFAULT_PREFS.sleepMinutes,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function isValidSessionRecord(item: unknown): item is FocusSessionRecord {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  const validModes = new Set(['pomodoro', 'deep', 'custom']);
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.goal === 'string' &&
    typeof candidate.minutes === 'number' &&
    Number.isFinite(candidate.minutes) &&
    candidate.minutes > 0 &&
    typeof candidate.mode === 'string' &&
    validModes.has(candidate.mode) &&
    typeof candidate.completedAt === 'string'
  );
}

function readTodaySessions(userId: string): FocusSessionRecord[] {
  try {
    const raw = window.localStorage.getItem(getSessionsStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidSessionRecord);
  } catch {
    return [];
  }
}

function getDurationSeconds(
  mode: TimerMode,
  phase: TimerPhase,
  sleepMinutes: number,
  customFocusMinutes: number,
  customBreakMinutes: number,
): number {
  if (mode === 'sleep' || phase === 'sleep') {
    return sleepMinutes * 60;
  }
  if (mode === 'pomodoro') {
    if (phase === 'shortBreak') return POMODORO_SHORT_BREAK_MIN * 60;
    if (phase === 'longBreak') return POMODORO_LONG_BREAK_MIN * 60;
    return POMODORO_FOCUS_MIN * 60;
  }
  if (mode === 'deep') {
    return (phase === 'focus' ? DEEP_FOCUS_MIN : DEEP_BREAK_MIN) * 60;
  }
  return (phase === 'focus' ? customFocusMinutes : customBreakMinutes) * 60;
}

// eslint-disable-next-line react-refresh/only-export-components
export function preloadStudyAudioEngine(): void {
  void import('./studyAudioEngine').catch(() => {});
}

export function StudyFocusProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const { t } = useTranslation('student');
  const userId = user?.id ?? 'guest';

  const initialPrefs = useMemo(() => readPrefs(userId), [userId]);

  const [mode, setModeState] = useState<TimerMode>('pomodoro');
  const [phase, setPhase] = useState<TimerPhase>('focus');
  const [sleepMinutes, setSleepMinutesState] = useState(initialPrefs.sleepMinutes);
  const [customFocusMinutes, setCustomFocusMinutes] = useState(initialPrefs.customFocusMinutes);
  const [customBreakMinutes, setCustomBreakMinutes] = useState(initialPrefs.customBreakMinutes);
  const [totalSeconds, setTotalSeconds] = useState(POMODORO_FOCUS_MIN * 60);
  const [remainingSeconds, setRemainingSeconds] = useState(POMODORO_FOCUS_MIN * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedRounds, setCompletedRounds] = useState(0);
  const [studyGoal, setStudyGoal] = useState('');
  const [autoStartBreak, setAutoStartBreak] = useState(initialPrefs.autoStartBreak);
  const [chimeEnabled, setChimeEnabled] = useState(initialPrefs.chimeEnabled);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(initialPrefs.dailyGoalMinutes);

  // Audio state (strictly single-track selection)
  const [activeTrackId, setActiveTrackId] = useState<SoundTrackId | null>(null);
  const [volume, setVolumeState] = useState(initialPrefs.volume);
  const [muted, setMuted] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  const [todaySessions, setTodaySessions] = useState<FocusSessionRecord[]>(() =>
    readTodaySessions(userId),
  );

  const engineRef = useRef<StudyAudioEngine | null>(null);
  const enginePromiseRef = useRef<Promise<StudyAudioEngine> | null>(null);
  const disposedRef = useRef(false);

  const loadEngine = useCallback(async (): Promise<StudyAudioEngine> => {
    if (engineRef.current) {
      return engineRef.current;
    }
    if (!enginePromiseRef.current) {
      enginePromiseRef.current = import('./studyAudioEngine')
        .then(({ StudyAudioEngine }) => {
          const instance = new StudyAudioEngine();
          if (disposedRef.current) {
            instance.dispose();
          } else {
            engineRef.current = instance;
          }
          return instance;
        })
        .catch((err) => {
          enginePromiseRef.current = null;
          throw err;
        });
    }
    return enginePromiseRef.current;
  }, []);

  const endTimeRef = useRef<number | null>(null);
  const remainingRef = useRef(remainingSeconds);
  const totalSecondsRef = useRef(totalSeconds);
  const isRunningRef = useRef(isRunning);
  const activeTrackIdRef = useRef<SoundTrackId | null>(activeTrackId);
  const volumeRef = useRef(volume);
  const mutedRef = useRef(muted);
  const lastNonZeroVolumeRef = useRef(initialPrefs.volume > 0 ? initialPrefs.volume : 65);
  const handlePhaseCompleteRef = useRef<() => void>(() => {});

  useEffect(() => {
    remainingRef.current = remainingSeconds;
  }, [remainingSeconds]);

  useEffect(() => {
    totalSecondsRef.current = totalSeconds;
  }, [totalSeconds]);

  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  useEffect(() => {
    activeTrackIdRef.current = activeTrackId;
  }, [activeTrackId]);

  // Sync volume on mount & changes
  useEffect(() => {
    volumeRef.current = volume;
    engineRef.current?.setVolume(volume / 100);
  }, [volume]);

  useEffect(() => {
    mutedRef.current = muted;
    engineRef.current?.setMuted(muted);
  }, [muted]);

  // Dispose audio engine cleanly on shell unmount (logout or entering live exam)
  useEffect(() => {
    disposedRef.current = false;
    return () => {
      disposedRef.current = true;
      engineRef.current?.dispose();
      engineRef.current = null;
      enginePromiseRef.current = null;
    };
  }, []);

  // Persist prefs
  useEffect(() => {
    try {
      const payload: StoredPrefs = {
        dailyGoalMinutes,
        volume,
        autoStartBreak,
        chimeEnabled,
        customFocusMinutes,
        customBreakMinutes,
        sleepMinutes,
      };
      window.localStorage.setItem(getPrefsStorageKey(userId), JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [
    userId,
    dailyGoalMinutes,
    volume,
    autoStartBreak,
    chimeEnabled,
    customFocusMinutes,
    customBreakMinutes,
    sleepMinutes,
  ]);

  // Persist sessions
  useEffect(() => {
    try {
      window.localStorage.setItem(getSessionsStorageKey(userId), JSON.stringify(todaySessions));
    } catch {
      // ignore storage errors
    }
  }, [userId, todaySessions]);

  const handlePhaseComplete = useCallback(() => {
    endTimeRef.current = null;

    if (mode === 'sleep' || phase === 'sleep') {
      setIsRunning(false);
      setRemainingSeconds(sleepMinutes * 60);
      setTotalSeconds(sleepMinutes * 60);
      if (activeTrackId) {
        if (engineRef.current) {
          setIsFadingOut(true);
          engineRef.current.fadeOutAndStop(6, () => {
            activeTrackIdRef.current = null;
            setActiveTrackId(null);
            setIsFadingOut(false);
          });
        } else {
          activeTrackIdRef.current = null;
          setActiveTrackId(null);
          setIsFadingOut(false);
        }
      }
      pushToast({
        tone: 'info',
        title: t('focus.toasts.sleepDoneTitle'),
        description: t('focus.toasts.sleepDoneBody'),
      });
      return;
    }

    if (chimeEnabled) {
      void loadEngine()
        .then((eng) => {
          if (disposedRef.current) return;
          eng.setVolume(volumeRef.current / 100);
          eng.setMuted(mutedRef.current);
          eng.playCompletionChime();
        })
        .catch(() => {
          // Audio engine failed to load; keep timer flow uninterrupted.
        });
    }

    if (phase === 'focus') {
      const completedMinutes = Math.max(1, Math.round(totalSeconds / 60));
      const newRecord: FocusSessionRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        goal: studyGoal.trim() || t('focus.defaultSessionGoal'),
        minutes: completedMinutes,
        mode,
        completedAt: new Date().toISOString(),
      };
      setTodaySessions((prev) => [newRecord, ...prev].slice(0, 20));

      const nextRounds = completedRounds + 1;
      setCompletedRounds(nextRounds);

      const nextPhase: TimerPhase =
        mode === 'pomodoro' && nextRounds % 4 === 0 ? 'longBreak' : 'shortBreak';
      const nextDuration = getDurationSeconds(
        mode,
        nextPhase,
        sleepMinutes,
        customFocusMinutes,
        customBreakMinutes,
      );

      setPhase(nextPhase);
      setTotalSeconds(nextDuration);
      setRemainingSeconds(nextDuration);

      pushToast({
        tone: 'success',
        title: t('focus.toasts.focusDoneTitle'),
        description: t('focus.toasts.focusDoneBody', { minutes: completedMinutes }),
      });

      if (autoStartBreak) {
        endTimeRef.current = Date.now() + nextDuration * 1000;
        setIsRunning(true);
      } else {
        setIsRunning(false);
      }
      return;
    }

    // Break finished -> back to focus
    const nextDuration = getDurationSeconds(
      mode,
      'focus',
      sleepMinutes,
      customFocusMinutes,
      customBreakMinutes,
    );
    setPhase('focus');
    setTotalSeconds(nextDuration);
    setRemainingSeconds(nextDuration);
    setIsRunning(false);

    pushToast({
      tone: 'info',
      title: t('focus.toasts.breakDoneTitle'),
      description: t('focus.toasts.breakDoneBody'),
    });
  }, [
    mode,
    phase,
    sleepMinutes,
    activeTrackId,
    pushToast,
    t,
    chimeEnabled,
    totalSeconds,
    studyGoal,
    completedRounds,
    customFocusMinutes,
    customBreakMinutes,
    autoStartBreak,
    loadEngine,
  ]);

  useEffect(() => {
    handlePhaseCompleteRef.current = handlePhaseComplete;
  }, [handlePhaseComplete]);

  // Drift-free countdown tick (interval stays stable while running)
  useEffect(() => {
    if (!isRunning) return undefined;
    if (endTimeRef.current === null) {
      endTimeRef.current = Date.now() + remainingRef.current * 1000;
    }

    const tick = () => {
      if (endTimeRef.current === null) return;
      const diffSec = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setRemainingSeconds((prev) => (prev === diffSec ? prev : diffSec));
      if (diffSec <= 0) {
        handlePhaseCompleteRef.current();
      }
    };

    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const setMode = useCallback(
    (nextMode: TimerMode) => {
      setIsRunning(false);
      endTimeRef.current = null;
      setModeState(nextMode);
      const nextPhase: TimerPhase = nextMode === 'sleep' ? 'sleep' : 'focus';
      setPhase(nextPhase);
      const nextSec = getDurationSeconds(
        nextMode,
        nextPhase,
        sleepMinutes,
        customFocusMinutes,
        customBreakMinutes,
      );
      setTotalSeconds(nextSec);
      setRemainingSeconds(nextSec);
    },
    [sleepMinutes, customFocusMinutes, customBreakMinutes],
  );

  const toggleRunning = useCallback(() => {
    if (!isRunningRef.current) {
      const currentRemaining = remainingRef.current;
      const currentTotal = totalSecondsRef.current;
      const startFrom = currentRemaining > 0 ? currentRemaining : currentTotal;
      if (currentRemaining <= 0) {
        remainingRef.current = currentTotal;
        setRemainingSeconds(currentTotal);
      }
      endTimeRef.current = Date.now() + startFrom * 1000;
      isRunningRef.current = true;
      setIsRunning(true);
      return;
    }
    endTimeRef.current = null;
    isRunningRef.current = false;
    setIsRunning(false);
  }, []);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    endTimeRef.current = null;
    const sec = getDurationSeconds(
      mode,
      phase,
      sleepMinutes,
      customFocusMinutes,
      customBreakMinutes,
    );
    setTotalSeconds(sec);
    setRemainingSeconds(sec);
  }, [mode, phase, sleepMinutes, customFocusMinutes, customBreakMinutes]);

  const skipPhase = useCallback(() => {
    setIsRunning(false);
    endTimeRef.current = null;
    if (mode === 'sleep') {
      const sec = sleepMinutes * 60;
      setTotalSeconds(sec);
      setRemainingSeconds(sec);
      return;
    }
    const nextPhase: TimerPhase =
      phase === 'focus'
        ? mode === 'pomodoro' && (completedRounds + 1) % 4 === 0
          ? 'longBreak'
          : 'shortBreak'
        : 'focus';
    const nextSec = getDurationSeconds(
      mode,
      nextPhase,
      sleepMinutes,
      customFocusMinutes,
      customBreakMinutes,
    );
    setPhase(nextPhase);
    setTotalSeconds(nextSec);
    setRemainingSeconds(nextSec);
  }, [mode, phase, completedRounds, sleepMinutes, customFocusMinutes, customBreakMinutes]);

  const setSleepMinutes = useCallback(
    (minutes: number) => {
      const clamped = Math.max(5, Math.min(120, Math.round(minutes)));
      setSleepMinutesState(clamped);
      if (mode === 'sleep') {
        setIsRunning(false);
        endTimeRef.current = null;
        setTotalSeconds(clamped * 60);
        setRemainingSeconds(clamped * 60);
      }
    },
    [mode],
  );

  const setCustomDurations = useCallback(
    (focusMin: number, breakMin: number) => {
      const safeFocus = Math.max(5, Math.min(120, Math.round(focusMin)));
      const safeBreak = Math.max(1, Math.min(30, Math.round(breakMin)));
      setCustomFocusMinutes(safeFocus);
      setCustomBreakMinutes(safeBreak);
      if (mode === 'custom') {
        setIsRunning(false);
        endTimeRef.current = null;
        const sec = (phase === 'focus' ? safeFocus : safeBreak) * 60;
        setTotalSeconds(sec);
        setRemainingSeconds(sec);
      }
    },
    [mode, phase],
  );

  const selectTrack = useCallback(
    (trackId: SoundTrackId) => {
      setIsFadingOut(false);
      if (activeTrackIdRef.current === trackId) {
        engineRef.current?.stopTrack();
        activeTrackIdRef.current = null;
        setActiveTrackId(null);
        return;
      }
      const nextVolume = volumeRef.current > 0 ? volumeRef.current : lastNonZeroVolumeRef.current;
      if (volumeRef.current === 0) {
        volumeRef.current = nextVolume;
        setVolumeState(nextVolume);
      }
      mutedRef.current = false;
      setMuted(false);
      activeTrackIdRef.current = trackId;
      setActiveTrackId(trackId);
      void loadEngine()
        .then((eng) => {
          if (disposedRef.current || activeTrackIdRef.current !== trackId) return;
          eng.setVolume(volumeRef.current / 100);
          eng.setMuted(mutedRef.current);
          eng.playTrack(trackId);
        })
        .catch(() => {
          if (!disposedRef.current && activeTrackIdRef.current === trackId) {
            activeTrackIdRef.current = null;
            setActiveTrackId(null);
          }
        });
    },
    [loadEngine],
  );

  const stopAudio = useCallback(() => {
    setIsFadingOut(false);
    engineRef.current?.stopTrack();
    activeTrackIdRef.current = null;
    setActiveTrackId(null);
  }, []);

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(nextVolume)));
    setVolumeState(clamped);
    if (clamped > 0) {
      lastNonZeroVolumeRef.current = clamped;
      setMuted(false);
    }
  }, []);

  const toggleMuted = useCallback(() => {
    if (!muted && volume === 0) {
      const restored = lastNonZeroVolumeRef.current > 0 ? lastNonZeroVolumeRef.current : 65;
      setVolumeState(restored);
      setMuted(false);
      return;
    }
    if (muted && volume === 0) {
      const restored = lastNonZeroVolumeRef.current > 0 ? lastNonZeroVolumeRef.current : 65;
      setVolumeState(restored);
      setMuted(false);
      return;
    }
    setMuted((prev) => !prev);
  }, [muted, volume]);

  const todayMinutes = useMemo(
    () => todaySessions.reduce((sum, item) => sum + item.minutes, 0),
    [todaySessions],
  );

  const timerValue = useMemo<StudyFocusTimerValue>(
    () => ({
      phase,
      totalSeconds,
      remainingSeconds,
      isRunning,
    }),
    [phase, totalSeconds, remainingSeconds, isRunning],
  );

  const configValue = useMemo<StudyFocusConfigValue>(
    () => ({
      mode,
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
    }),
    [
      mode,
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
    ],
  );

  return (
    <StudyFocusConfigContext.Provider value={configValue}>
      <StudyFocusTimerContext.Provider value={timerValue}>
        {children}
      </StudyFocusTimerContext.Provider>
    </StudyFocusConfigContext.Provider>
  );
}
