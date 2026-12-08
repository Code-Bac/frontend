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
const StudentPlaceholderPage = lazy(() =>
  import('../../features/dev/RolePlaceholders').then((m) => ({
    default: m.StudentPlaceholderPage,
  })),
);
const AdminPlaceholderPage = lazy(() =>
  import('../../features/dev/RolePlaceholders').then((m) => ({ default: m.AdminPlaceholderPage })),
);
const FutureRoleStubPage = lazy(() =>
  import('../../features/dev/RolePlaceholders').then((m) => ({ default: m.FutureRoleStubPage })),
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
                element: withSuspense(<StudentPlaceholderPage title="S9. Timed Mock Exam" />),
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
                element: withSuspense(<StudentPlaceholderPage title="S1. Welcome" />),
              },
              {
                path: 'dashboard',
                element: withSuspense(<StudentPlaceholderPage title="S2. Dashboard" />),
              },
              {
                path: 'curriculum',
                element: withSuspense(<StudentPlaceholderPage title="S3. Curriculum Map" />),
              },
              {
                path: 'lessons/:lessonId',
                element: withSuspense(<StudentPlaceholderPage title="S4. Lesson" />),
              },
              {
                path: 'exercises/:exerciseId',
                element: withSuspense(<StudentPlaceholderPage title="S5. Exercise" />),
              },
              {
                path: 'quizzes',
                element: withSuspense(<StudentPlaceholderPage title="S6. Quizzes" />),
              },
              {
                path: 'quizzes/:quizId',
                element: withSuspense(<StudentPlaceholderPage title="S7. Quiz Taking" />),
              },
              {
                path: 'quizzes/:quizId/attempts/:attemptId',
                element: withSuspense(<StudentPlaceholderPage title="S8. Quiz Result" />),
              },
              {
                path: 'mock-exams',
                element: withSuspense(<StudentPlaceholderPage title="S9. Mock Exams" />),
              },
              {
                path: 'mock-exams/:examId',
                element: withSuspense(<StudentPlaceholderPage title="S9. Mock Exam Start" />),
              },
              {
                path: 'mock-exams/:examId/attempts/:attemptId',
                element: withSuspense(<StudentPlaceholderPage title="S9. Mock Exam Result" />),
              },
              {
                path: 'question-bank',
                element: withSuspense(<StudentPlaceholderPage title="S10. Question Bank" />),
              },
              {
                path: 'progress',
                element: withSuspense(<StudentPlaceholderPage title="S11. Progress" />),
              },
              {
                path: 'achievements',
                element: withSuspense(<StudentPlaceholderPage title="S12. Points & Badges" />),
              },
              {
                path: 'leaderboard',
                element: withSuspense(<StudentPlaceholderPage title="S13. Leaderboard" />),
              },
              {
                path: 'community',
                element: withSuspense(<StudentPlaceholderPage title="S14. Community" />),
              },
              {
                path: 'community/new',
                element: withSuspense(<StudentPlaceholderPage title="S14. New Post" />),
              },
              {
                path: 'community/:postId',
                element: withSuspense(<StudentPlaceholderPage title="S14. Post Details" />),
              },
              {
                path: 'profile',
                element: withSuspense(<StudentPlaceholderPage title="S16. Profile & Settings" />),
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
