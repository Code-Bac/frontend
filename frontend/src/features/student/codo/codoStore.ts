import { createContext, useContext } from 'react';
import { useMatch } from 'react-router-dom';

export interface OpenCodoOptions {
  lessonId?: string;
  prompt?: string;
}

export interface CodoContextValue {
  isOpen: boolean;
  openCodo: (options?: OpenCodoOptions) => void;
  closeCodo: () => void;
}

export const CodoContext = createContext<CodoContextValue | null>(null);

/**
 * Returns true on routes where Codo must not appear:
 * - Active quiz taking (`/app/quizzes/:quizId`) and live mock exams (`/app/mock-exams/:examId/live`)
 *   to preserve assessment integrity.
 * - Onboarding (`/app/welcome`) where Codo is already showcased inline.
 */
export function useIsCodoHiddenRoute(): boolean {
  const isQuizAttempt = Boolean(useMatch('/app/quizzes/:quizId'));
  const isLiveExam = Boolean(useMatch('/app/mock-exams/:examId/live'));
  const isWelcome = Boolean(useMatch('/app/welcome'));
  return isQuizAttempt || isLiveExam || isWelcome;
}

export function useCodo(): CodoContextValue {
  const ctx = useContext(CodoContext);
  if (!ctx) {
    throw new Error('useCodo must be used within a CodoProvider');
  }
  return ctx;
}

export function useCodoOptional(): CodoContextValue | null {
  return useContext(CodoContext);
}
