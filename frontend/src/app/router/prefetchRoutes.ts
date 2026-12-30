import { preloadNamespace, type LazyNamespace } from '../../i18n';

interface PrefetchEntry {
  load: () => Promise<unknown>;
  ns?: LazyNamespace | readonly LazyNamespace[];
}

const ROUTE_PREFETCHERS: Record<string, PrefetchEntry> = {
  '/login': { load: () => import('../../features/auth/pages/LoginPage'), ns: 'auth' },
  '/register': { load: () => import('../../features/auth/pages/RegisterPage'), ns: 'auth' },
  '/app/dashboard': { load: () => import('../../features/student/pages/DashboardPage'), ns: 'student' },
  '/app/curriculum': { load: () => import('../../features/student/pages/CurriculumPage'), ns: 'student' },
  '/app/glossary': { load: () => import('../../features/student/pages/GlossaryPage'), ns: 'student' },
  '/app/question-bank': { load: () => import('../../features/student/pages/QuestionBankPage'), ns: 'student' },
  '/app/quizzes': { load: () => import('../../features/student/pages/QuizzesPage'), ns: 'student' },
  '/app/mock-exams': { load: () => import('../../features/student/pages/MockExamsPages'), ns: 'student' },
  '/app/focus': { load: () => import('../../features/student/pages/FocusStudioPage'), ns: 'student' },
  '/app/community': { load: () => import('../../features/student/pages/CommunityPages'), ns: 'student' },
  '/app/leaderboard': { load: () => import('../../features/student/pages/LeaderboardPage'), ns: 'student' },
  '/app/progress': { load: () => import('../../features/student/pages/ProgressPage'), ns: 'student' },
  '/app/achievements': { load: () => import('../../features/student/pages/AchievementsPage'), ns: 'student' },
  '/app/profile': {
    load: () => import('../../features/student/pages/ProfilePage'),
    ns: ['student', 'auth'],
  },
};

const prefetched = new Set<string>();

export function isSaveDataEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}

/**
 * Speculatively prefetches a lazy route chunk and its i18n namespace(s) on hover/focus intent.
 * Deduplicated per session and skipped when the user has Save-Data enabled.
 */
export function prefetchRoute(path: string): void {
  if (prefetched.has(path) || isSaveDataEnabled()) return;
  const entry = ROUTE_PREFETCHERS[path];
  if (!entry) return;
  prefetched.add(path);
  void entry.load().catch(() => {
    prefetched.delete(path);
  });
  if (entry.ns) {
    const list = Array.isArray(entry.ns) ? entry.ns : [entry.ns];
    list.forEach((ns) => {
      void preloadNamespace(ns).catch(() => {});
    });
  }
}
