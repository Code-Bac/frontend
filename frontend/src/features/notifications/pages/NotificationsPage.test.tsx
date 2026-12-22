import { useEffect } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProviders } from '../../../app/providers/AppProviders';
import { useAuth } from '../../../app/providers/AuthProvider';
import i18n from '../../../i18n';
import { resetMockNotificationsState } from '../../../mocks/proposed/notifications';
import { NotificationsBell } from '../components/NotificationsBell';
import { NotificationsPage } from './NotificationsPage';

function StudentGate({ children }: { children: React.ReactNode }) {
  const { user, switchDevRole, isAuthenticated, isBootstrapping } = useAuth();

  useEffect(() => {
    if (!isBootstrapping && user?.email !== 'youssef@codebac.eg') {
      void switchDevRole('student');
    }
  }, [isBootstrapping, switchDevRole, user?.email]);

  if (isBootstrapping || !isAuthenticated || user?.email !== 'youssef@codebac.eg') {
    return null;
  }
  return <>{children}</>;
}

function renderNotifications(initialEntry = '/app/notifications') {
  const router = createMemoryRouter(
    [
      {
        path: '/app/notifications',
        element: (
          <StudentGate>
            <NotificationsPage />
          </StudentGate>
        ),
      },
      {
        path: '/app/dashboard',
        element: (
          <StudentGate>
            <NotificationsBell />
          </StudentGate>
        ),
      },
      {
        path: '/app/community',
        element: <div>Community Target</div>,
      },
    ],
    { initialEntries: [initialEntry] },
  );

  return render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
}

describe('NotificationsPage & Bell link', () => {
  beforeEach(async () => {
    resetMockNotificationsState();
    if (i18n.language !== 'en') {
      await i18n.changeLanguage('en');
    }
  });

  afterEach(async () => {
    window.localStorage.clear();
    if (i18n.language !== 'en') {
      await i18n.changeLanguage('en');
    }
  });

  it('filters by Unread and category and supports Mark all read', async () => {
    const user = userEvent.setup();
    renderNotifications('/app/notifications');

    expect(await screen.findByRole('heading', { name: 'All Notifications' })).toBeInTheDocument();
    expect(await screen.findByText('Your answer was marked Best Answer')).toBeInTheDocument();

    // Category filter: Assessments only
    await user.click(screen.getByRole('button', { name: 'Assessments' }));
    expect(screen.getByText('Unit 3 Mock Exam is ready')).toBeInTheDocument();
    expect(screen.queryByText('Your answer was marked Best Answer')).not.toBeInTheDocument();

    // Reset category and mark all read
    await user.click(screen.getByRole('button', { name: 'All categories' }));
    await user.click(screen.getByRole('button', { name: /mark all read/i }));

    await user.click(screen.getByRole('button', { name: /^unread$/i }));
    await waitFor(() => {
      expect(screen.getByText(/no unread notifications/i)).toBeInTheDocument();
    });
  });

  it('navigates from NotificationsBell footer link to /app/notifications', async () => {
    const user = userEvent.setup();
    renderNotifications('/app/dashboard');

    await user.click(await screen.findByRole('button', { name: /notifications/i }));
    await user.click(await screen.findByRole('button', { name: /view all notifications/i }));

    expect(await screen.findByRole('heading', { name: 'All Notifications' })).toBeInTheDocument();
  });
});
