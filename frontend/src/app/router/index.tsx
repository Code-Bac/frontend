import { lazy, Suspense, type ComponentType, type ReactNode } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { preloadNamespace, type LazyNamespace } from '../../i18n';
import { env } from '../../lib/env';
import { GuestOnly, RoleGuard } from './guards';
import { RootChrome } from './RootChrome';
import { RouteFallback } from './RouteFallback';
import { RouteErrorElement } from './RouteErrorElement';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lazyWithNs<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>,
  ...namespaces: LazyNamespace[]
) {
  return lazy(async () => {
    const [mod] = await Promise.all([loader(), ...namespaces.map((ns) => preloadNamespace(ns))]);
    return mod;
  });
}

const LandingPage = lazyWithNs(
  () => import('../../features/landing/LandingPage').then((m) => ({ default: m.LandingPage })),
  'landing',
);
const LegalPage = lazyWithNs(
  () => import('../../features/landing/LegalPage').then((m) => ({ default: m.LegalPage })),
  'landing',
);
const LoginPage = lazyWithNs(
  () => import('../../features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage })),
  'auth',
);
const RegisterPage = lazyWithNs(
  () => import('../../features/auth/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })),
  'auth',
);
const VerifyEmailPage = lazyWithNs(
  () =>
    import('../../features/auth/pages/VerifyEmailPage').then((m) => ({
      default: m.VerifyEmailPage,
    })),
  'auth',
);
const ForgotPasswordPage = lazyWithNs(
  () =>
    import('../../features/auth/pages/ForgotPasswordPage').then((m) => ({
      default: m.ForgotPasswordPage,
    })),
  'auth',
);
const ResetPasswordPage = lazyWithNs(
  () =>
    import('../../features/auth/pages/ResetPasswordPage').then((m) => ({
      default: m.ResetPasswordPage,
    })),
  'auth',
);
const SystemErrorPage = lazyWithNs(
  () =>
    import('../../features/auth/pages/SystemErrorPage').then((m) => ({
      default: m.SystemErrorPage,
    })),
  'auth',
);
const ComponentsShowcasePage = __ENABLE_MOCKS__
  ? lazyWithNs(
      () =>
        import('../../features/dev/ComponentsShowcasePage').then((m) => ({
          default: m.ComponentsShowcasePage,
        })),
      'student',
    )
  : null;
const StudentShell = lazyWithNs(
  () => import('../../components/layout/StudentShell').then((m) => ({ default: m.StudentShell })),
  'student',
);
const AdminShell = lazyWithNs(
  () => import('../../components/layout/AdminShell').then((m) => ({ default: m.AdminShell })),
  'admin',
);
const ExamShell = lazyWithNs(
  () => import('../../components/layout/ExamShell').then((m) => ({ default: m.ExamShell })),
  'student',
);
const AdminDashboardPage = lazyWithNs(
  () =>
    import('../../features/admin/pages/AdminDashboardPage').then((m) => ({
      default: m.AdminDashboardPage,
    })),
  'admin',
);
const AdminUsersPage = lazyWithNs(
  () =>
    import('../../features/admin/pages/AdminUsersPage').then((m) => ({
      default: m.AdminUsersPage,
    })),
  'admin',
);
const AdminContentManagerPage = lazyWithNs(
  () =>
    import('../../features/admin/pages/AdminContentManagerPage').then((m) => ({
      default: m.AdminContentManagerPage,
    })),
  'admin',
);
const AdminContentEditorPage = lazyWithNs(
  () =>
    import('../../features/admin/pages/AdminContentEditorPage').then((m) => ({
      default: m.AdminContentEditorPage,
    })),
  'admin',
);
const AdminRevisionPage = lazyWithNs(
  () =>
    import('../../features/admin/pages/AdminRevisionPage').then((m) => ({
      default: m.AdminRevisionPage,
    })),
  'admin',
);
const AdminRevisionsQueuePage = lazyWithNs(
  () =>
    import('../../features/admin/pages/AdminRevisionsQueuePage').then((m) => ({
      default: m.AdminRevisionsQueuePage,
    })),
  'admin',
);
const AdminAiQuestionsPage = lazyWithNs(
  () =>
    import('../../features/admin/pages/AdminAiQuestionsPage').then((m) => ({
      default: m.AdminAiQuestionsPage,
    })),
  'admin',
);
const AdminCommunityPage = lazyWithNs(
  () =>
    import('../../features/admin/pages/AdminCommunityPage').then((m) => ({
      default: m.AdminCommunityPage,
    })),
  'admin',
);
const AdminAuditLogPage = lazyWithNs(
  () =>
    import('../../features/admin/pages/AdminAuditLogPage').then((m) => ({
      default: m.AdminAuditLogPage,
    })),
  'admin',
);
const AdminAiSourcesPage = lazyWithNs(
  () =>
    import('../../features/admin/pages/AdminAiSourcesPage').then((m) => ({
      default: m.AdminAiSourcesPage,
    })),
  'admin',
);
const AdminProfilePage = lazyWithNs(
  () =>
    import('../../features/admin/pages/AdminProfilePage').then((m) => ({
      default: m.AdminProfilePage,
    })),
  'admin',
  'auth',
);
const ParentShell = lazyWithNs(
  () => import('../../components/layout/ParentShell').then((m) => ({ default: m.ParentShell })),
  'parent',
);
const ParentDashboardPage = lazyWithNs(
  () =>
    import('../../features/parent/pages/ParentDashboardPage').then((m) => ({
      default: m.ParentDashboardPage,
    })),
  'parent',
  'student',
);
const ParentProfilePage = lazyWithNs(
  () =>
    import('../../features/parent/pages/ParentProfilePage').then((m) => ({
      default: m.ParentProfilePage,
    })),
  'parent',
  'auth',
);
const ParentReportsPage = lazyWithNs(
  () =>
    import('../../features/parent/pages/ParentReportsPage').then((m) => ({
      default: m.ParentReportsPage,
    })),
  'parent',
);
const ReviewerShell = lazyWithNs(
  () => import('../../components/layout/ReviewerShell').then((m) => ({ default: m.ReviewerShell })),
  'reviewer',
);
const ReviewerQueuePage = lazyWithNs(
  () =>
    import('../../features/reviewer/pages/ReviewerQueuePage').then((m) => ({
      default: m.ReviewerQueuePage,
    })),
  'reviewer',
  'admin',
);
const ReviewerHistoryPage = lazyWithNs(
  () =>
    import('../../features/reviewer/pages/ReviewerHistoryPage').then((m) => ({
      default: m.ReviewerHistoryPage,
    })),
  'reviewer',
  'admin',
);
const ReviewerRevisionDetailPage = lazyWithNs(
  () =>
    import('../../features/reviewer/pages/ReviewerRevisionDetailPage').then((m) => ({
      default: m.ReviewerRevisionDetailPage,
    })),
  'reviewer',
  'admin',
);
const ReviewerProfilePage = lazyWithNs(
  () =>
    import('../../features/reviewer/pages/ReviewerProfilePage').then((m) => ({
      default: m.ReviewerProfilePage,
    })),
  'reviewer',
  'auth',
);
const WelcomePage = lazyWithNs(
  () => import('../../features/student/pages/WelcomePage').then((m) => ({ default: m.WelcomePage })),
  'student',
);
const DashboardPage = lazyWithNs(
  () =>
    import('../../features/student/pages/DashboardPage').then((m) => ({
      default: m.DashboardPage,
    })),
  'student',
);
const CurriculumPage = lazyWithNs(
  () =>
    import('../../features/student/pages/CurriculumPage').then((m) => ({
      default: m.CurriculumPage,
    })),
  'student',
);
const LessonPage = lazyWithNs(
  () => import('../../features/student/pages/LessonPage').then((m) => ({ default: m.LessonPage })),
  'student',
);
const ExercisePage = lazyWithNs(
  () =>
    import('../../features/student/pages/ExercisePage').then((m) => ({ default: m.ExercisePage })),
  'student',
);
const QuizzesPage = lazyWithNs(
  () => import('../../features/student/pages/QuizzesPage').then((m) => ({ default: m.QuizzesPage })),
  'student',
);
const QuizTakingPage = lazyWithNs(
  () =>
    import('../../features/student/pages/QuizTakingPage').then((m) => ({
      default: m.QuizTakingPage,
    })),
  'student',
);
const QuizResultPage = lazyWithNs(
  () =>
    import('../../features/student/pages/AssessmentResultView').then((m) => ({
      default: m.QuizResultPage,
    })),
  'student',
);
const MockExamsListPage = lazyWithNs(
  () =>
    import('../../features/student/pages/MockExamsPages').then((m) => ({
      default: m.MockExamsListPage,
    })),
  'student',
);
const MockExamStartPage = lazyWithNs(
  () =>
    import('../../features/student/pages/MockExamsPages').then((m) => ({
      default: m.MockExamStartPage,
    })),
  'student',
);
const MockExamLivePage = lazyWithNs(
  () =>
    import('../../features/student/pages/MockExamsPages').then((m) => ({
      default: m.MockExamLivePage,
    })),
  'student',
);
const MockExamResultPage = lazyWithNs(
  () =>
    import('../../features/student/pages/AssessmentResultView').then((m) => ({
      default: m.MockExamResultPage,
    })),
  'student',
);
const QuestionBankPage = lazyWithNs(
  () =>
    import('../../features/student/pages/QuestionBankPage').then((m) => ({
      default: m.QuestionBankPage,
    })),
  'student',
);
const ProgressPage = lazyWithNs(
  () =>
    import('../../features/student/pages/ProgressPage').then((m) => ({ default: m.ProgressPage })),
  'student',
);
const AchievementsPage = lazyWithNs(
  () =>
    import('../../features/student/pages/AchievementsPage').then((m) => ({
      default: m.AchievementsPage,
    })),
  'student',
);
const LeaderboardPage = lazyWithNs(
  () =>
    import('../../features/student/pages/LeaderboardPage').then((m) => ({
      default: m.LeaderboardPage,
    })),
  'student',
);
const CommunityListPage = lazyWithNs(
  () =>
    import('../../features/student/pages/CommunityPages').then((m) => ({
      default: m.CommunityListPage,
    })),
  'student',
);
const CommunityNewPostPage = lazyWithNs(
  () =>
    import('../../features/student/pages/CommunityPages').then((m) => ({
      default: m.CommunityNewPostPage,
    })),
  'student',
);
const CommunityPostDetailPage = lazyWithNs(
  () =>
    import('../../features/student/pages/CommunityPages').then((m) => ({
      default: m.CommunityPostDetailPage,
    })),
  'student',
);
const ProfilePage = lazyWithNs(
  () => import('../../features/student/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })),
  'student',
  'auth',
);
const GlossaryPage = lazyWithNs(
  () =>
    import('../../features/student/pages/GlossaryPage').then((m) => ({ default: m.GlossaryPage })),
  'student',
);
const NotificationsPage = lazy(() =>
  import('../../features/notifications/pages/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  })),
);
const FocusStudioPage = lazyWithNs(
  () =>
    import('../../features/student/pages/FocusStudioPage').then((m) => ({
      default: m.FocusStudioPage,
    })),
  'student',
);

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{node}</Suspense>;
}

const appRouter = createBrowserRouter([
  {
    element: <RootChrome />,
    errorElement: <RouteErrorElement />,
    children: [
      { path: '/', element: withSuspense(<LandingPage />) },
      { path: '/privacy', element: withSuspense(<LegalPage kind="privacy" />) },
      { path: '/terms', element: withSuspense(<LegalPage kind="terms" />) },
      {
        element: <GuestOnly />,
        children: [
          { path: '/login', element: withSuspense(<LoginPage />) },
          { path: '/register', element: withSuspense(<RegisterPage />) },
          { path: '/forgot-password', element: withSuspense(<ForgotPasswordPage />) },
        ],
      },
      { path: '/verify-email', element: withSuspense(<VerifyEmailPage />) },
      { path: '/reset-password', element: withSuspense(<ResetPasswordPage />) },
      { path: '/403', element: withSuspense(<SystemErrorPage code="403" />) },
      { path: '/503', element: withSuspense(<SystemErrorPage code="503" />) },

      ...(__ENABLE_MOCKS__ && (env.isDev || env.useMocks) && ComponentsShowcasePage
        ? [
            {
              path: '/dev/components',
              element: withSuspense(<ComponentsShowcasePage />),
            },
          ]
        : []),

      {
        element: <RoleGuard allowedRoles={['Student']} />,
        children: [
          {
            path: '/app/mock-exams/:examId/live',
            element: withSuspense(<ExamShell />),
            children: [
              {
                index: true,
                element: withSuspense(<MockExamLivePage />),
              },
            ],
          },
          {
            path: '/app',
            element: withSuspense(<StudentShell />),
            children: [
              { index: true, element: <Navigate to="/app/dashboard" replace /> },
              {
                path: 'welcome',
                element: withSuspense(<WelcomePage />),
              },
              {
                path: 'dashboard',
                element: withSuspense(<DashboardPage />),
              },
              {
                path: 'curriculum',
                element: withSuspense(<CurriculumPage />),
              },
              {
                path: 'glossary',
                element: withSuspense(<GlossaryPage />),
              },
              {
                path: 'lessons/:lessonId',
                element: withSuspense(<LessonPage />),
              },
              {
                path: 'exercises/:exerciseId',
                element: withSuspense(<ExercisePage />),
              },
              {
                path: 'quizzes',
                element: withSuspense(<QuizzesPage />),
              },
              {
                path: 'quizzes/:quizId',
                element: withSuspense(<QuizTakingPage />),
              },
              {
                path: 'quizzes/:quizId/attempts/:attemptId',
                element: withSuspense(<QuizResultPage />),
              },
              {
                path: 'mock-exams',
                element: withSuspense(<MockExamsListPage />),
              },
              {
                path: 'mock-exams/:examId',
                element: withSuspense(<MockExamStartPage />),
              },
              {
                path: 'mock-exams/:examId/attempts/:attemptId',
                element: withSuspense(<MockExamResultPage />),
              },
              {
                path: 'question-bank',
                element: withSuspense(<QuestionBankPage />),
              },
              {
                path: 'progress',
                element: withSuspense(<ProgressPage />),
              },
              {
                path: 'achievements',
                element: withSuspense(<AchievementsPage />),
              },
              {
                path: 'leaderboard',
                element: withSuspense(<LeaderboardPage />),
              },
              {
                path: 'community',
                element: withSuspense(<CommunityListPage />),
              },
              {
                path: 'community/new',
                element: withSuspense(<CommunityNewPostPage />),
              },
              {
                path: 'community/:postId',
                element: withSuspense(<CommunityPostDetailPage />),
              },
              {
                path: 'focus',
                element: withSuspense(<FocusStudioPage />),
              },
              {
                path: 'profile',
                element: withSuspense(<ProfilePage />),
              },
              {
                path: 'notifications',
                element: withSuspense(<NotificationsPage />),
              },
            ],
          },
        ],
      },

      {
        element: <RoleGuard allowedRoles={['Admin']} />,
        children: [
          {
            path: '/admin',
            element: withSuspense(<AdminShell />),
            children: [
              {
                index: true,
                element: withSuspense(<AdminDashboardPage />),
              },
              { path: 'users', element: withSuspense(<AdminUsersPage />) },
              { path: 'content', element: <Navigate to="/admin/content/subjects" replace /> },
              {
                path: 'content/:type',
                element: withSuspense(<AdminContentManagerPage />),
              },
              {
                path: 'content/:type/new',
                element: withSuspense(<AdminContentEditorPage />),
              },
              {
                path: 'content/:type/:id',
                element: withSuspense(<AdminContentEditorPage />),
              },
              {
                path: 'revisions',
                element: withSuspense(<AdminRevisionsQueuePage />),
              },
              {
                path: 'revisions/:revisionId',
                element: withSuspense(<AdminRevisionPage />),
              },
              {
                path: 'ai-questions',
                element: withSuspense(<AdminAiQuestionsPage />),
              },
              {
                path: 'community',
                element: withSuspense(<AdminCommunityPage />),
              },
              {
                path: 'audit-log',
                element: withSuspense(<AdminAuditLogPage />),
              },
              {
                path: 'ai-sources',
                element: withSuspense(<AdminAiSourcesPage />),
              },
              {
                path: 'profile',
                element: withSuspense(<AdminProfilePage />),
              },
              {
                path: 'notifications',
                element: withSuspense(<NotificationsPage />),
              },
            ],
          },
        ],
      },

      {
        element: <RoleGuard allowedRoles={['Parent']} />,
        children: [
          {
            path: '/parent',
            element: withSuspense(<ParentShell />),
            children: [
              { index: true, element: withSuspense(<ParentDashboardPage />) },
              { path: 'reports', element: withSuspense(<ParentReportsPage />) },
              { path: 'profile', element: withSuspense(<ParentProfilePage />) },
              { path: 'notifications', element: withSuspense(<NotificationsPage />) },
            ],
          },
        ],
      },
      {
        element: <RoleGuard allowedRoles={['Reviewer']} />,
        children: [
          {
            path: '/reviewer',
            element: withSuspense(<ReviewerShell />),
            children: [
              { index: true, element: withSuspense(<ReviewerQueuePage />) },
              { path: 'history', element: withSuspense(<ReviewerHistoryPage />) },
              {
                path: 'revisions/:revisionId',
                element: withSuspense(<ReviewerRevisionDetailPage />),
              },
              { path: 'profile', element: withSuspense(<ReviewerProfilePage />) },
              { path: 'notifications', element: withSuspense(<NotificationsPage />) },
            ],
          },
        ],
      },

      { path: '*', element: withSuspense(<SystemErrorPage code="404" />) },
    ],
  },
], {
  basename: import.meta.env.BASE_URL,
});

export function AppRouterProvider() {
  return <RouterProvider router={appRouter} />;
}
