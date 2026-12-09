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
const AdminPlaceholderPage = lazy(() =>
  import('../../features/dev/RolePlaceholders').then((m) => ({ default: m.AdminPlaceholderPage })),
);
const FutureRoleStubPage = lazy(() =>
  import('../../features/dev/RolePlaceholders').then((m) => ({ default: m.FutureRoleStubPage })),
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

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{node}</Suspense>;
}

const appRouter = createBrowserRouter([
  {
    element: <RootChrome />,
    errorElement: <RouteErrorElement />,
    children: [
      { path: '/', element: withSuspense(<LandingPage />) },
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
                path: 'profile',
                element: withSuspense(<ProfilePage />),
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
                element: withSuspense(<AdminPlaceholderPage title="A1. Admin Dashboard" />),
              },
              { path: 'users', element: withSuspense(<AdminPlaceholderPage title="A2. Users" />) },
              { path: 'content', element: <Navigate to="/admin/content/subjects" replace /> },
              {
                path: 'content/:type',
                element: withSuspense(<AdminPlaceholderPage title="A3. Content Manager" />),
              },
              {
                path: 'content/:type/new',
                element: withSuspense(<AdminPlaceholderPage title="A4. New Content" />),
              },
              {
                path: 'content/:type/:id',
                element: withSuspense(<AdminPlaceholderPage title="A4. Edit Content" />),
              },
              {
                path: 'revisions/:revisionId',
                element: withSuspense(<AdminPlaceholderPage title="A5. Revision Feedback" />),
              },
              {
                path: 'ai-questions',
                element: withSuspense(<AdminPlaceholderPage title="A6. AI Draft Questions" />),
              },
              {
                path: 'community',
                element: withSuspense(<AdminPlaceholderPage title="A7. Community Moderation" />),
              },
              {
                path: 'audit-log',
                element: withSuspense(<AdminPlaceholderPage title="A8. Audit Log" />),
              },
              {
                path: 'ai-sources',
                element: withSuspense(<AdminPlaceholderPage title="A9. AI Knowledge Sources" />),
              },
              {
                path: 'profile',
                element: withSuspense(<AdminPlaceholderPage title="A10. Admin Profile" />),
              },
            ],
          },
        ],
      },

      {
        element: <RoleGuard allowedRoles={['Parent']} />,
        children: [
          { path: '/parent/*', element: withSuspense(<FutureRoleStubPage roleName="Parent" />) },
        ],
      },
      {
        element: <RoleGuard allowedRoles={['Reviewer']} />,
        children: [
          {
            path: '/reviewer/*',
            element: withSuspense(<FutureRoleStubPage roleName="Reviewer" />),
          },
        ],
      },

      { path: '*', element: withSuspense(<SystemErrorPage code="404" />) },
    ],
  },
]);

export function AppRouterProvider() {
  return <RouterProvider router={appRouter} />;
}
