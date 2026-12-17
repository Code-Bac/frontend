import { useContext } from 'react';
import { StudyFocusContext, type StudyFocusContextValue } from './studyFocusTypes';

export function useStudyFocus(): StudyFocusContextValue {
  const ctx = useContext(StudyFocusContext);
  if (!ctx) {
    throw new Error('useStudyFocus must be used within StudyFocusProvider');
  }
  return ctx;
}
