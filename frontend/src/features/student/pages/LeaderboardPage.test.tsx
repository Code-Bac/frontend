import { useEffect } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProviders } from '../../../app/providers/AppProviders';
import { useAuth } from '../../../app/providers/AuthProvider';
import i18n from '../../../i18n';
import { LeaderboardPage } from './LeaderboardPage';

function DevSessionGate({
  preset,
  children,
}: {
  preset: 'student' | 'student-first';
  children: React.ReactNode;
}) {
  const { user, switchDevRole, isAuthenticated, isBootstrapping } = useAuth();
  const expectedEmail = preset === 'student' ? 'youssef@codebac.eg' : 'salma@codebac.eg';

  useEffect(() => {
    if (!isBootstrapping && user?.email !== expectedEmail) {
      void switchDevRole(preset);
    }
  }, [expectedEmail, isBootstrapping, preset, switchDevRole, user?.email]);

  if (isBootstrapping || !isAuthenticated || user?.email !== expectedEmail) {
    return null;
  }

  return <>{children}</>;
}

function renderLeaderboard(preset: 'student' | 'student-first' = 'student') {
  const router = createMemoryRouter(
    [
      {
        path: '/app/leaderboard',
        element: (
          <DevSessionGate preset={preset}>
            <LeaderboardPage />
          </DevSessionGate>
        ),
      },
    ],
    { initialEntries: ['/app/leaderboard'] },
  );

  return render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
}

describe('LeaderboardPage Podium & Table Views', () => {
  beforeEach(async () => {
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

  it('defaults to the Podium + rounded rows view for opted-in students', async () => {
    renderLeaderboard('student');

    expect(await screen.findByText(/your current position/i)).toBeInTheDocument();

    const podiumBtn = screen.getByRole('button', { name: /^podium$/i });
    const tableBtn = screen.getByRole('button', { name: /^table$/i });
    expect(podiumBtn).toHaveAttribute('aria-pressed', 'true');
    expect(tableBtn).toHaveAttribute('aria-pressed', 'false');

    // No table element when in Podium view
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    // Podium #1, #2, #3 pedestals and #4+ ranked rows appear with all seeded students
    expect(screen.getByText('#1')).toBeInTheDocument();
    expect(screen.getByText('#2')).toBeInTheDocument();
    expect(screen.getByText('#3')).toBeInTheDocument();
    expect(screen.getByText('Nourhan Ali')).toBeInTheDocument();
    expect(screen.getByText('Kamal Tarek')).toBeInTheDocument();
    expect(screen.getByText('Mariam Hassan')).toBeInTheDocument();
    expect(screen.getByText('Omar Khaled')).toBeInTheDocument();
    expect(screen.getByText('Hana Mostafa')).toBeInTheDocument();
    expect(screen.getByText('Karim Nabil')).toBeInTheDocument();
  });

  it('switches smoothly between Podium view and Table view', async () => {
    const user = userEvent.setup();
    renderLeaderboard('student');

    expect(await screen.findByText(/your current position/i)).toBeInTheDocument();

    const podiumBtn = screen.getByRole('button', { name: /^podium$/i });
    const tableBtn = screen.getByRole('button', { name: /^table$/i });

    await user.click(tableBtn);
    expect(tableBtn).toHaveAttribute('aria-pressed', 'true');
    expect(podiumBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('table')).toBeInTheDocument();

    await user.click(podiumBtn);
    expect(podiumBtn).toHaveAttribute('aria-pressed', 'true');
    expect(tableBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('switches between Weekly and All-time tabs and updates Cairo note + points in Podium view', async () => {
    const user = userEvent.setup();
    renderLeaderboard('student');

    expect(await screen.findByText('1,820')).toBeInTheDocument();
    expect(screen.queryByText(/cairo time/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /^weekly$/i }));

    expect(await screen.findByText(/cairo time/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('310')).toBeInTheDocument();
    });
    expect(screen.queryByText('1,820')).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /^all-time$/i }));
    expect(await screen.findByText('1,820')).toBeInTheDocument();
    expect(screen.queryByText(/cairo time/i)).not.toBeInTheDocument();
  });

  it('hides the view switcher while opted out and reveals Podium view after opting in', async () => {
    const user = userEvent.setup();
    renderLeaderboard('student-first');

    expect(
      await screen.findByText(/not participating in the leaderboard yet/i),
    ).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: /display mode/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('switch', { name: /participate in leaderboard/i }));

    expect(await screen.findByRole('group', { name: /display mode/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^podium$/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText('#1')).toBeInTheDocument();
  });
});
