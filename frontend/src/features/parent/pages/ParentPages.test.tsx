import { useEffect } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppProviders } from '../../../app/providers/AppProviders';
import { useAuth } from '../../../app/providers/AuthProvider';
import { ParentShell } from '../../../components/layout/ParentShell';
import i18n from '../../../i18n';
import { ParentDashboardPage } from './ParentDashboardPage';
import { ParentProfilePage } from './ParentProfilePage';
import { ParentReportsPage } from './ParentReportsPage';

function ParentSessionGate({ children }: { children: React.ReactNode }) {
  const { user, switchDevRole, isAuthenticated, isBootstrapping } = useAuth();

  useEffect(() => {
    if (!isBootstrapping && user?.email !== 'parent@codebac.eg') {
      void switchDevRole('parent');
    }
  }, [isBootstrapping, switchDevRole, user?.email]);

  if (isBootstrapping || !isAuthenticated || user?.email !== 'parent@codebac.eg') {
    return null;
  }
  return <>{children}</>;
}

function renderParentRoute(initialEntry: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/parent',
        element: (
          <ParentSessionGate>
            <ParentShell />
          </ParentSessionGate>
        ),
        children: [
          { index: true, element: <ParentDashboardPage /> },
          { path: 'reports', element: <ParentReportsPage /> },
          { path: 'profile', element: <ParentProfilePage /> },
        ],
      },
    ],
    { initialEntries: [initialEntry] },
  );

  void i18n.changeLanguage('en');

  return render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
}

describe('Parent Portal', () => {
  it('renders read-only student dashboard with completion, mastery ring, assessments, and privacy notice', async () => {
    renderParentRoute('/parent');

    expect(
      await screen.findByRole('heading', { name: 'Parent Monitoring Dashboard' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Student AI Tutor chats and coding submissions are kept private/i),
    ).toBeInTheDocument();

    expect(await screen.findByRole('heading', { name: 'Youssef Adel' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Overall completion/i })).toBeInTheDocument();

    const table = await screen.findByRole('table');
    expect(within(table).getByText(/Unit 1 Checkup/i)).toBeInTheDocument();
  });

  it('validates used linking code, links a second student, and switches between linked students', async () => {
    const user = userEvent.setup();
    renderParentRoute('/parent');

    expect(await screen.findByRole('heading', { name: 'Youssef Adel' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Link Another Student' }));
    const dialog = screen.getByRole('dialog');
    const codeInput = within(dialog).getByLabelText(/Parent linking code/i);

    // Already-used code shows INVALID_LINK_CODE inline error inside modal
    await user.type(codeInput, 'CB-4829-EG');
    await user.click(within(dialog).getByRole('button', { name: 'Link Student' }));
    expect(
      await within(dialog).findByText(/invalid or has already been used/i),
    ).toBeInTheDocument();

    // Valid unused code links Salma Tarek and switches active view to her
    await user.clear(codeInput);
    await user.type(codeInput, 'CB-2222-EG');
    await user.click(within(dialog).getByRole('button', { name: 'Link Student' }));

    expect(
      await screen.findByText('Salma Tarek has been linked to your Parent account.'),
    ).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Salma Tarek' })).toBeInTheDocument();

    // Switch tab back to Youssef Adel and verify dashboard updates
    await user.click(screen.getByRole('tab', { name: /Youssef Adel/i }));
    expect(await screen.findByRole('heading', { name: 'Youssef Adel' })).toBeInTheDocument();
  });

  it('renders Parent profile with neutral Account Details and localizes points in Arabic', async () => {
    renderParentRoute('/parent/profile');
    expect(await screen.findByRole('heading', { name: 'Parent Profile' })).toBeInTheDocument();
    expect(await screen.findByText('Linked Students (1)')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Account Details' })).toBeInTheDocument();
    expect(screen.queryByText('Admin Account Details')).not.toBeInTheDocument();

    await i18n.changeLanguage('ar');
    expect(await screen.findByText(/420 نقطة/)).toBeInTheDocument();
    await i18n.changeLanguage('en');
  });

  it('renders structured Parent performance Bento with assessment filters and Egyptian Arabic copy', async () => {
    const user = userEvent.setup();
    renderParentRoute('/parent');

    expect(await screen.findByRole('heading', { name: 'Youssef Adel' })).toBeInTheDocument();
    expect(screen.getByText('Quiz Avg')).toBeInTheDocument();
    expect(screen.getByText('Mock Avg')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Recent Assessment Score Trend' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Quizzes' }));
    expect(within(screen.getByRole('table')).getByText(/Unit 1 Checkup/i)).toBeInTheDocument();

    await i18n.changeLanguage('ar');
    expect(
      await screen.findByRole('heading', { name: 'لوحة متابعة ولي الأمر' }),
    ).toBeInTheDocument();
    expect(screen.getByText('متوسط Quizzes')).toBeInTheDocument();
    expect(screen.getAllByText('برونزية').length).toBeGreaterThan(0);
    await i18n.changeLanguage('en');
  });

  it('Phase 4: displays completed lessons, privacy-safe exercise statuses, and last active timestamp', async () => {
    renderParentRoute('/parent');

    expect(await screen.findByRole('heading', { name: 'Youssef Adel' })).toBeInTheDocument();
    expect(screen.getByText(/Last active:/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Completed Lessons' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Coding Exercise Status' })).toBeInTheDocument();
    expect(screen.getByText(/only completion status is shown/i)).toBeInTheDocument();
  });

  it('Phase 4: unlinks student from Dashboard and shows empty state', async () => {
    const user = userEvent.setup();
    renderParentRoute('/parent');

    expect(await screen.findByRole('heading', { name: 'Youssef Adel' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Unlink Student' }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Unlink Student' }));

    expect(
      await screen.findByText('Youssef Adel has been unlinked from your Parent account.'),
    ).toBeInTheDocument();
    expect(await screen.findByText('No linked students yet')).toBeInTheDocument();
  });

  it('Phase 4: renders printable Weekly Report page and triggers window.print()', async () => {
    const user = userEvent.setup();
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    try {
      renderParentRoute('/parent/reports');

      expect(
        await screen.findByRole('heading', { name: 'Weekly Student Progress Report' }),
      ).toBeInTheDocument();
      expect(await screen.findByText('Week-over-Week Summary')).toBeInTheDocument();
      expect(screen.getByText('Lessons Completed')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /Print \/ Save PDF/i }));
      expect(printSpy).toHaveBeenCalledTimes(1);
    } finally {
      printSpy.mockRestore();
    }
  });

  it('Phase 4: Parent profile displays localized Arabic badge chip and unlink action', async () => {
    renderParentRoute('/parent/profile');
    expect(await screen.findByRole('heading', { name: 'Parent Profile' })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Unlink Student' })).toBeInTheDocument();

    await i18n.changeLanguage('ar');
    expect(await screen.findByText('برونزية')).toBeInTheDocument();
    await i18n.changeLanguage('en');
  });
});
