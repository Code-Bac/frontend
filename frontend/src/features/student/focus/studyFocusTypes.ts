import { createContext } from 'react';
import type { SoundTrackId } from './soundCatalog';

export type TimerMode = 'pomodoro' | 'deep' | 'sleep' | 'custom';
export type TimerPhase = 'focus' | 'shortBreak' | 'longBreak' | 'sleep';

export interface FocusSessionRecord {
  id: string;
  goal: string;
  minutes: number;
  mode: Exclude<TimerMode, 'sleep'>;
  completedAt: string;
}

export interface StudyFocusTimerValue {
  phase: TimerPhase;
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
}

export interface StudyFocusConfigValue {
  mode: TimerMode;
  completedRounds: number;
  studyGoal: string;
  autoStartBreak: boolean;
  chimeEnabled: boolean;
  sleepMinutes: number;
  customFocusMinutes: number;
  customBreakMinutes: number;

  // Timer actions
  setMode: (mode: TimerMode) => void;
  toggleRunning: () => void;
  resetTimer: () => void;
  skipPhase: () => void;
  setStudyGoal: (goal: string) => void;
  setAutoStartBreak: (value: boolean) => void;
  setChimeEnabled: (value: boolean) => void;
  setSleepMinutes: (minutes: number) => void;
  setCustomDurations: (focusMin: number, breakMin: number) => void;

  // Single-track audio state & actions
  activeTrackId: SoundTrackId | null;
  volume: number;
  muted: boolean;
  isFadingOut: boolean;
  selectTrack: (trackId: SoundTrackId) => void;
  stopAudio: () => void;
  setVolume: (volume: number) => void;
  toggleMuted: () => void;

  // Daily stats
  todaySessions: FocusSessionRecord[];
  todayMinutes: number;
  dailyGoalMinutes: number;
  setDailyGoalMinutes: (minutes: number) => void;
}

export type StudyFocusContextValue = StudyFocusTimerValue & StudyFocusConfigValue;

export const StudyFocusTimerContext = createContext<StudyFocusTimerValue | null>(null);
export const StudyFocusConfigContext = createContext<StudyFocusConfigValue | null>(null);
