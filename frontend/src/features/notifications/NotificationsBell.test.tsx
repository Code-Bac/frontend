import { useEffect } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '../../app/providers/AppProviders';
import { useAuth } from '../../app/providers/AuthProvider';
import { AdminShell } from '../../components/layout/AdminShell';
import { ParentShell } from '../../components/layout/ParentShell';
import { ReviewerShell } from '../../components/layout/ReviewerShell';
import { StudentShell } from '../../components/layout/StudentShell';
import i18n from '../../i18n';

type RoleOption = 'student' | 'reviewer' | 'admin' | 'parent';

const ROLE_EMAIL: Record<RoleOption, string> = {
  student: 'youssef@codebac.eg',
  reviewer: 'reviewer@codebac.eg',
  admin: 'admin@codebac.eg',
  parent: 'parent@codebac.eg',
};

function RoleGate({ role, children }: { role: RoleOption; children: React.ReactNode }) {
  const { user, switchDevRole, isAuthenticated, isBootstrapping } = useAuth();
  const expectedEmail = ROLE_EMAIL[role];

  useEffect(() => {
    if (!isBootstrapping && user?.email !== expectedEmail) {
      void switchDevRole(role);
    }
  }, [isBootstrapping, expectedEmail, role, switchDevRole, user?.email]);

  if (isBootstrapping || !isAuthenticated || user?.email !== expectedEmail) {
    return null;
  }
  return <>{children}</>;
}

function renderRoleShell(role: RoleOption) {
  const shellElement =
    role === 'student' ? (
      <StudentShell />
    ) : role === 'reviewer' ? (
      <ReviewerShell />
    ) : role === 'admin' ? (
      <AdminShell />
    ) : (
      <ParentShell />
    );

  const basePath =
    role === 'student'
      ? '/app'
      : role === 'reviewer'
        ? '/reviewer'
        : role === 'admin'
          ? '/admin'
          : '/parent';

  const router = createMemoryRouter(
    [
      {
        path: basePath,
        element: <RoleGate role={role}>{shellElement}</RoleGate>,
        children: [
          { index: true, element: <div>Home Content</div> },
          { path: '*', element: <div>Destination Screen</div> },
        ],
      },
    ],
    { initialEntries: [basePath] },
  );

  void i18n.changeLanguage('en');

  return render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
}

describe('NotificationsBell across all 4 roles', () => {
  it('renders Student notifications, filters unread, marks item read on click, and navigates', async () => {
    const user = userEvent.setup();
    renderRoleShell('student');

    const bell = await screen.findByRole('button', { name: /Notifications \(2 unread/i });
    await user.click(bell);

    const dialog = await screen.findByRole('dialog', { name: 'Notifications' });
    expect(within(dialog).getByText('Your answer was marked Best Answer')).toBeInTheDocument();
    expect(within(dialog).getByText('Keep your 7-day Streak alive')).toBeInTheDocument();

    // Filter by Unread -> hides already-read streak reminder
    await user.click(within(dialog).getByRole('button', { name: 'Unread' }));
    expect(within(dialog).queryByText('Keep your 7-day Streak alive')).not.toBeInTheDocument();
    expect(within(dialog).getByText('Unit 3 Mock Exam is ready')).toBeInTheDocument();

    // Clicking an unread notification marks it read and navigates
    await user.click(within(dialog).getByText('Your answer was marked Best Answer'));
    expect(await screen.findByText('Destination Screen')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Notifications \(1 unread/i })).toBeInTheDocument();
    });
  });

  it('renders Reviewer notifications and supports Mark all read', async () => {
    const user = userEvent.setup();
    renderRoleShell('reviewer');

    const bell = await screen.findByRole('button', { name: /Notifications \(2 unread/i });
    await user.click(bell);

    const dialog = await screen.findByRole('dialog', { name: 'Notifications' });
    expect(within(dialog).getByText('New Quiz revision awaiting review')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Mark all read' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument();
    });

    await user.click(within(dialog).getByRole('button', { name: 'Unread' }));
    expect(
      await within(dialog).findByText('No unread notifications right now.'),
    ).toBeInTheDocument();
  });

  it('renders Admin notifications with Egyptian Arabic localization', async () => {
    const user = userEvent.setup();
    renderRoleShell('admin');

    const bell = await screen.findByRole('button', { name: /Notifications \(2 unread/i });
    await i18n.changeLanguage('ar');

    await user.click(await screen.findByRole('button', { name: /الإشعارات/i }));
    const dialog = await screen.findByRole('dialog', { name: 'الإشعارات' });
    expect(within(dialog).getByText('الـ Reviewer طلب تعديلات على درس')).toBeInTheDocument();

    await i18n.changeLanguage('en');
    expect(bell).toBeInTheDocument();
  });

  it('renders Parent read-only progress notifications', async () => {
    const user = userEvent.setup();
    renderRoleShell('parent');

    const bell = await screen.findByRole('button', { name: /Notifications \(2 unread/i });
    await user.click(bell);

    const dialog = await screen.findByRole('dialog', { name: 'Notifications' });
    expect(
      within(dialog).getByText('New Quiz score recorded for Youssef Adel'),
    ).toBeInTheDocument();
    expect(within(dialog).getByText('Topic flagged for extra practice')).toBeInTheDocument();
  });
});
