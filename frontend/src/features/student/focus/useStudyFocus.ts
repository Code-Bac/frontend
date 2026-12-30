import { useContext, useMemo } from 'react';
import {
  StudyFocusConfigContext,
  StudyFocusTimerContext,
  type StudyFocusConfigValue,
  type StudyFocusContextValue,
  type StudyFocusTimerValue,
} from './studyFocusTypes';

export function useStudyFocusTimer(): StudyFocusTimerValue {
  const ctx = useContext(StudyFocusTimerContext);
  if (!ctx) {
    throw new Error('useStudyFocusTimer must be used within StudyFocusProvider');
  }
  return ctx;
}

export function useStudyFocusConfig(): StudyFocusConfigValue {
  const ctx = useContext(StudyFocusConfigContext);
  if (!ctx) {
    throw new Error('useStudyFocusConfig must be used within StudyFocusProvider');
  }
  return ctx;
}

export function useStudyFocus(): StudyFocusContextValue {
  const timer = useStudyFocusTimer();
  const config = useStudyFocusConfig();
  return useMemo(() => ({ ...config, ...timer }), [config, timer]);
}
