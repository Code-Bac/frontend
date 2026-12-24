import { useEffect, type ReactNode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, Link, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AppProviders } from '../../../app/providers/AppProviders';
import { useAuth } from '../../../app/providers/AuthProvider';
import { StudentShell } from '../../../components/layout/StudentShell';
import i18n from '../../../i18n';
import { LessonPage } from '../pages/LessonPage';

function StudentSessionGate({ children }: { children: ReactNode }) {
  const { user, switchDevRole } = useAuth();
  useEffect(() => {
    if (!user) {
      void switchDevRole('student');
    }
  }, [user, switchDevRole]);
  if (!user) return null;
  return <>{children}</>;
}

function renderShellAt(initialEntry: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/app',
        element: (
          <StudentSessionGate>
            <StudentShell />
          </StudentSessionGate>
        ),
        children: [
          {
            path: 'dashboard',
            element: (
              <div>
                Dashboard stub
                <Link to="/app/quizzes/quiz-1">Go to quiz</Link>
              </div>
            ),
          },
          { path: 'lessons/:lessonId', element: <LessonPage /> },
          { path: 'quizzes/:quizId', element: <div>Quiz taking stub</div> },
          { path: 'quizzes/:quizId/attempts/:attemptId', element: <div>Quiz result stub</div> },
          { path: 'mock-exams/:examId/live', element: <div>Live exam stub</div> },
          { path: 'welcome', element: <div>Welcome stub</div> },
        ],
      },
    ],
    { initialEntries: [initialEntry] },
  );

  return {
    router,
    ...render(
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>,
    ),
  };
}

describe('CodoLauncher & CodoChatDrawer integration', () => {
  afterEach(async () => {
    window.sessionStorage.clear();
    window.localStorage.clear();
    if (i18n.language !== 'en') {
      await i18n.changeLanguage('en');
    }
  });

  it('renders floating Codo on /app/dashboard, dismisses greeting into sessionStorage, and opens chat drawer', async () => {
    const user = userEvent.setup();
    renderShellAt('/app/dashboard');

    const dismissBtn = await screen.findByRole('button', { name: /dismiss greeting/i });
    await user.click(dismissBtn);
    expect(window.sessionStorage.getItem('codebac.codoGreeted')).toBe('1');
    expect(screen.queryByRole('button', { name: /dismiss greeting/i })).not.toBeInTheDocument();

    const fab = await screen.findByRole('button', { name: /ask codo/i });
    const getRig = () => fab.querySelector('[data-codo="rig"]');

    // Hover cycles through all 4 Codo intro messages & reactions and wraps around
    await user.hover(fab);
    expect(screen.getByTestId('codo-launcher-hover-bubble')).toHaveTextContent(
      /Hi! I'm Codo, your AI assistant/i,
    );
    expect(getRig()).toHaveAttribute('data-reaction', 'greet');

    await user.unhover(fab);
    await user.hover(fab);
    expect(screen.getByTestId('codo-launcher-hover-bubble')).toHaveTextContent(
      /Need a hint on your code/i,
    );
    expect(getRig()).toHaveAttribute('data-reaction', 'celebrate');

    await user.unhover(fab);
    await user.hover(fab);
    expect(getRig()).toHaveAttribute('data-reaction', 'curious');

    await user.unhover(fab);
    await user.hover(fab);
    expect(getRig()).toHaveAttribute('data-reaction', 'hop');

    await user.unhover(fab);
    await user.hover(fab);
    expect(getRig()).toHaveAttribute('data-reaction', 'greet');

    await user.click(fab);
    expect(
      await screen.findByPlaceholderText(/ask codo anything about python/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /give an example/i }));
    expect(await screen.findByText(/short python example/i)).toBeInTheDocument();
  });

  it('opens shared Codo drawer from LessonPage inside StudentShell and handles out-of-scope + 503 retry', async () => {
    const user = userEvent.setup();
    renderShellAt('/app/lessons/l-py-vars');

    const lessonBtn = await screen.findByRole('button', { name: /ask codo — ai tutor/i });
    await user.click(lessonBtn);

    const input = await screen.findByPlaceholderText(/ask a question about this lesson/i);
    await user.type(input, 'What is the weather today?');
    await user.click(screen.getByRole('button', { name: /^send$/i }));
    expect(await screen.findByText(/outside curriculum scope/i)).toBeInTheDocument();

    await user.type(input, 'Trigger __ai_down__ error');
    await user.click(screen.getByRole('button', { name: /^send$/i }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    expect(input).toHaveValue('Trigger __ai_down__ error');
  });

  it('hides Codo FAB during active quiz, live exam, and WelcomePage, and suppresses open drawer on assessment navigation', async () => {
    const user = userEvent.setup();
    const { router, unmount: unmountNav } = renderShellAt('/app/dashboard');

    const fab = await screen.findByRole('button', { name: /ask codo/i });
    await user.click(fab);
    expect(
      await screen.findByPlaceholderText(/ask codo anything about python/i),
    ).toBeInTheDocument();

    await router.navigate('/app/quizzes/quiz-1');
    expect(await screen.findByText('Quiz taking stub')).toBeInTheDocument();
    expect(screen.queryByTestId('codo-launcher')).not.toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    unmountNav();

    const { unmount: unmountExam } = renderShellAt('/app/mock-exams/exam-1/live');
    expect(await screen.findByText('Live exam stub')).toBeInTheDocument();
    expect(screen.queryByTestId('codo-launcher')).not.toBeInTheDocument();
    unmountExam();

    const { unmount: unmountWelcome } = renderShellAt('/app/welcome');
    expect(await screen.findByText('Welcome stub')).toBeInTheDocument();
    expect(screen.queryByTestId('codo-launcher')).not.toBeInTheDocument();
    unmountWelcome();

    renderShellAt('/app/quizzes/quiz-1/attempts/att-1');
    expect(await screen.findByText('Quiz result stub')).toBeInTheDocument();
    expect(screen.getByTestId('codo-launcher')).toBeInTheDocument();
  });
});
