import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

const EXACT_TITLE_KEYS: Record<string, string> = {
  '/': 'landing',
  '/login': 'login',
  '/register': 'register',
  '/verify-email': 'verifyEmail',
  '/forgot-password': 'forgotPassword',
  '/reset-password': 'resetPassword',
  '/privacy': 'privacy',
  '/terms': 'terms',
  '/403': 'forbidden',
  '/503': 'unavailable',
  '/app': 'studentDashboard',
  '/app/welcome': 'studentWelcome',
  '/app/dashboard': 'studentDashboard',
  '/app/curriculum': 'studentCurriculum',
  '/app/glossary': 'studentGlossary',
  '/app/quizzes': 'studentQuizzes',
  '/app/mock-exams': 'studentMockExams',
  '/app/question-bank': 'studentQuestionBank',
  '/app/progress': 'studentProgress',
  '/app/achievements': 'studentAchievements',
  '/app/leaderboard': 'studentLeaderboard',
  '/app/community': 'studentCommunity',
  '/app/focus': 'studentFocus',
  '/app/profile': 'studentProfile',
  '/app/notifications': 'notifications',
  '/admin': 'adminDashboard',
  '/admin/users': 'adminUsers',
  '/admin/content': 'adminContent',
  '/admin/revisions': 'adminRevisions',
  '/admin/ai-questions': 'adminAiQuestions',
  '/admin/community': 'adminCommunity',
  '/admin/audit-log': 'adminAuditLog',
  '/admin/ai-sources': 'adminAiSources',
  '/admin/profile': 'adminProfile',
  '/admin/notifications': 'notifications',
  '/parent': 'parentDashboard',
  '/parent/reports': 'parentReports',
  '/parent/profile': 'parentProfile',
  '/parent/notifications': 'notifications',
  '/reviewer': 'reviewerQueue',
  '/reviewer/history': 'reviewerHistory',
  '/reviewer/profile': 'reviewerProfile',
  '/reviewer/notifications': 'notifications',
};

const PREFIX_TITLE_KEYS: Array<[string, string]> = [
  ['/app/lessons/', 'studentLesson'],
  ['/app/exercises/', 'studentExercise'],
  ['/app/quizzes/', 'studentQuizzes'],
  ['/app/mock-exams/', 'studentMockExams'],
  ['/app/community/', 'studentCommunity'],
  ['/admin/content/', 'adminContent'],
  ['/admin/revisions/', 'adminRevisions'],
  ['/reviewer/revisions/', 'reviewerDetail'],
];

export function resolvePageTitleKey(pathname: string): string {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const exact = EXACT_TITLE_KEYS[normalized];
  if (exact) return exact;

  for (const [prefix, key] of PREFIX_TITLE_KEYS) {
    if (normalized.startsWith(prefix)) return key;
  }

  return 'notFound';
}

export function RouteTitleSync() {
  const { pathname } = useLocation();
  const { t, i18n } = useTranslation('common');

  useEffect(() => {
    const key = resolvePageTitleKey(pathname);
    const brand = t('brand');
    const pageTitle = t(`pageTitles.${key}`);
    document.title = key === 'landing' ? `${brand} — ${pageTitle}` : `${pageTitle} — ${brand}`;
  }, [pathname, i18n.language, t]);

  return null;
}
