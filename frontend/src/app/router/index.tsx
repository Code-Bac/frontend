import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { env } from '../../lib/env';
import { GuestOnly, RoleGuard } from './guards';
import { RootChrome } from './RootChrome';
import { RouteFallback } from './RouteFallback';
import { RouteErrorElement } from './RouteErrorElement';

const LandingPage = lazy(() =>
  import('../../features/landing/LandingPage').then((m) => ({ default: m.LandingPage })),
);
const LegalPage = lazy(() =>
  import('../../features/landing/LegalPage').then((m) => ({ default: m.LegalPage })),
);
const LoginPage = lazy(() =>
  import('../../features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('../../features/auth/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);
const VerifyEmailPage = lazy(() =>
  import('../../features/auth/pages/VerifyEmailPage').then((m) => ({ default: m.VerifyEmailPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('../../features/auth/pages/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import('../../features/auth/pages/ResetPasswordPage').then((m) => ({
    default: m.ResetPasswordPage,
  })),
);
const SystemErrorPage = lazy(() =>
  import('../../features/auth/pages/SystemErrorPage').then((m) => ({ default: m.SystemErrorPage })),
);
const ComponentsShowcasePage = lazy(() =>
  import('../../features/dev/ComponentsShowcasePage').then((m) => ({
    default: m.ComponentsShowcasePage,
  })),
);
const StudentShell = lazy(() =>
  import('../../components/layout/StudentShell').then((m) => ({ default: m.StudentShell })),
);
const AdminShell = lazy(() =>
  import('../../components/layout/AdminShell').then((m) => ({ default: m.AdminShell })),
);
const ExamShell = lazy(() =>
  import('../../components/layout/ExamShell').then((m) => ({ default: m.ExamShell })),
);
const AdminDashboardPage = lazy(() =>
  import('../../features/admin/pages/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  })),
);
const AdminUsersPage = lazy(() =>
  import('../../features/admin/pages/AdminUsersPage').then((m) => ({
    default: m.AdminUsersPage,
  })),
);
const AdminContentManagerPage = lazy(() =>
  import('../../features/admin/pages/AdminContentManagerPage').then((m) => ({
    default: m.AdminContentManagerPage,
  })),
);
const AdminContentEditorPage = lazy(() =>
  import('../../features/admin/pages/AdminContentEditorPage').then((m) => ({
    default: m.AdminContentEditorPage,
  })),
);
const AdminRevisionPage = lazy(() =>
  import('../../features/admin/pages/AdminRevisionPage').then((m) => ({
    default: m.AdminRevisionPage,
  })),
);
const AdminRevisionsQueuePage = lazy(() =>
  import('../../features/admin/pages/AdminRevisionsQueuePage').then((m) => ({
    default: m.AdminRevisionsQueuePage,
  })),
);
const AdminAiQuestionsPage = lazy(() =>
  import('../../features/admin/pages/AdminAiQuestionsPage').then((m) => ({
    default: m.AdminAiQuestionsPage,
  })),
);
const AdminCommunityPage = lazy(() =>
  import('../../features/admin/pages/AdminCommunityPage').then((m) => ({
    default: m.AdminCommunityPage,
  })),
);
const AdminAuditLogPage = lazy(() =>
  import('../../features/admin/pages/AdminAuditLogPage').then((m) => ({
    default: m.AdminAuditLogPage,
  })),
);
const AdminAiSourcesPage = lazy(() =>
  import('../../features/admin/pages/AdminAiSourcesPage').then((m) => ({
    default: m.AdminAiSourcesPage,
  })),
);
const AdminProfilePage = lazy(() =>
  import('../../features/admin/pages/AdminProfilePage').then((m) => ({
    default: m.AdminProfilePage,
  })),
);
const ParentShell = lazy(() =>
  import('../../components/layout/ParentShell').then((m) => ({ default: m.ParentShell })),
);
const ParentDashboardPage = lazy(() =>
  import('../../features/parent/pages/ParentDashboardPage').then((m) => ({
    default: m.ParentDashboardPage,
  })),
);
const ParentProfilePage = lazy(() =>
  import('../../features/parent/pages/ParentProfilePage').then((m) => ({
    default: m.ParentProfilePage,
  })),
);
const ParentReportsPage = lazy(() =>
  import('../../features/parent/pages/ParentReportsPage').then((m) => ({
    default: m.ParentReportsPage,
  })),
);
const ReviewerShell = lazy(() =>
  import('../../components/layout/ReviewerShell').then((m) => ({ default: m.ReviewerShell })),
);
const ReviewerQueuePage = lazy(() =>
  import('../../features/reviewer/pages/ReviewerQueuePage').then((m) => ({
    default: m.ReviewerQueuePage,
  })),
);
const ReviewerHistoryPage = lazy(() =>
  import('../../features/reviewer/pages/ReviewerHistoryPage').then((m) => ({
    default: m.ReviewerHistoryPage,
  })),
);
const ReviewerRevisionDetailPage = lazy(() =>
  import('../../features/reviewer/pages/ReviewerRevisionDetailPage').then((m) => ({
    default: m.ReviewerRevisionDetailPage,
  })),
);
const ReviewerProfilePage = lazy(() =>
  import('../../features/reviewer/pages/ReviewerProfilePage').then((m) => ({
    default: m.ReviewerProfilePage,
  })),
);
const WelcomePage = lazy(() =>
  import('../../features/student/pages/WelcomePage').then((m) => ({ default: m.WelcomePage })),
);
const DashboardPage = lazy(() =>
  import('../../features/student/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const CurriculumPage = lazy(() =>
  import('../../features/student/pages/CurriculumPage').then((m) => ({
    default: m.CurriculumPage,
  })),
);
const LessonPage = lazy(() =>
  import('../../features/student/pages/LessonPage').then((m) => ({ default: m.LessonPage })),
);
const ExercisePage = lazy(() =>
  import('../../features/student/pages/ExercisePage').then((m) => ({ default: m.ExercisePage })),
);
const QuizzesPage = lazy(() =>
  import('../../features/student/pages/QuizzesPage').then((m) => ({ default: m.QuizzesPage })),
);
const QuizTakingPage = lazy(() =>
  import('../../features/student/pages/QuizTakingPage').then((m) => ({
    default: m.QuizTakingPage,
  })),
);
const QuizResultPage = lazy(() =>
  import('../../features/student/pages/AssessmentResultView').then((m) => ({
    default: m.QuizResultPage,
  })),
);
const MockExamsListPage = lazy(() =>
  import('../../features/student/pages/MockExamsPages').then((m) => ({
    default: m.MockExamsListPage,
  })),
);
const MockExamStartPage = lazy(() =>
  import('../../features/student/pages/MockExamsPages').then((m) => ({
    default: m.MockExamStartPage,
  })),
);
const MockExamLivePage = lazy(() =>
  import('../../features/student/pages/MockExamsPages').then((m) => ({
    default: m.MockExamLivePage,
  })),
);
const MockExamResultPage = lazy(() =>
  import('../../features/student/pages/AssessmentResultView').then((m) => ({
    default: m.MockExamResultPage,
  })),
);
const QuestionBankPage = lazy(() =>
  import('../../features/student/pages/QuestionBankPage').then((m) => ({
    default: m.QuestionBankPage,
  })),
);
const ProgressPage = lazy(() =>
  import('../../features/student/pages/ProgressPage').then((m) => ({ default: m.ProgressPage })),
);
const AchievementsPage = lazy(() =>
  import('../../features/student/pages/AchievementsPage').then((m) => ({
    default: m.AchievementsPage,
  })),
);
const LeaderboardPage = lazy(() =>
  import('../../features/student/pages/LeaderboardPage').then((m) => ({
    default: m.LeaderboardPage,
  })),
);
const CommunityListPage = lazy(() =>
  import('../../features/student/pages/CommunityPages').then((m) => ({
    default: m.CommunityListPage,
  })),
);
const CommunityNewPostPage = lazy(() =>
  import('../../features/student/pages/CommunityPages').then((m) => ({
    default: m.CommunityNewPostPage,
  })),
);
const CommunityPostDetailPage = lazy(() =>
  import('../../features/student/pages/CommunityPages').then((m) => ({
    default: m.CommunityPostDetailPage,
  })),
);
const ProfilePage = lazy(() =>
  import('../../features/student/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);
const GlossaryPage = lazy(() =>
  import('../../features/student/pages/GlossaryPage').then((m) => ({ default: m.GlossaryPage })),
);
const NotificationsPage = lazy(() =>
  import('../../features/notifications/pages/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  })),
);
const FocusStudioPage = lazy(() =>
  import('../../features/student/pages/FocusStudioPage').then((m) => ({
    default: m.FocusStudioPage,
  })),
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

      ...(env.isDev || env.useMocks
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
