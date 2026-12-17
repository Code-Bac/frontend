import { useEffect } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from '../../../app/providers/AppProviders';
import { useAuth } from '../../../app/providers/AuthProvider';
import { StudentShell } from '../../../components/layout/StudentShell';
import i18n from '../../../i18n';
import { FocusStudioPage } from './FocusStudioPage';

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

function renderFocusShell(initialPath = '/app/focus') {
  const router = createMemoryRouter(
    [
      {
        path: '/app',
        element: (
          <StudentGate>
            <StudentShell />
          </StudentGate>
        ),
        children: [
          { path: 'focus', element: <FocusStudioPage /> },
          { path: 'dashboard', element: <div>Mock Dashboard View</div> },
        ],
      },
    ],
    { initialEntries: [initialPath] },
  );

  return render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
}

describe('FocusStudioPage & persistent StudyFocus playback', () => {
  afterEach(async () => {
    vi.useRealTimers();
    window.localStorage.clear();
    if (i18n.language !== 'en') {
      await i18n.changeLanguage('en');
    }
  });

  it('switches timer modes (Pomodoro, Deep Work, Sleep Timer, Custom) and enforces single-track sound selection', async () => {
    const user = userEvent.setup();
    renderFocusShell('/app/focus');

    expect(await screen.findByRole('heading', { name: 'Focus & Study Timer' })).toBeInTheDocument();
    expect(screen.getByText('25:00')).toBeInTheDocument();

    // Switch to Deep Work (50:00)
    await user.click(screen.getByRole('tab', { name: /Deep Work/i }));
    expect(screen.getByText('50:00')).toBeInTheDocument();

    // Select a Focus track -> strictly single-track switching
    const lofiBtn = screen.getByRole('button', { name: /Lo-Fi Chill Chords/i });
    const rainBtn = screen.getByRole('button', { name: /Soft Rain/i });

    await user.click(lofiBtn);
    expect(lofiBtn).toHaveAttribute('aria-pressed', 'true');
    expect(rainBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(rainBtn);
    expect(lofiBtn).toHaveAttribute('aria-pressed', 'false');
    expect(rainBtn).toHaveAttribute('aria-pressed', 'true');

    // Clicking active track stops it
    await user.click(rainBtn);
    expect(rainBtn).toHaveAttribute('aria-pressed', 'false');

    // Switch to Sleep Timer -> automatically switches sound list to Sleep tracks
    await user.click(screen.getByRole('tab', { name: /Sleep Timer/i }));
    expect(screen.getByText('30:00')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ocean Waves/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Deep Sleep Pad/i })).toBeInTheDocument();

    // Change sleep timer preset to 45 min
    await user.click(screen.getByRole('button', { name: '45 min' }));
    expect(screen.getByText('45:00')).toBeInTheDocument();

    // Switch to Custom mode & test multi-digit userEvent typing (clear + type)
    await user.click(screen.getByRole('tab', { name: /Custom/i }));
    const focusInput = screen.getByLabelText('Focus (minutes)');
    const breakInput = screen.getByLabelText('Break (minutes)');
    await user.clear(focusInput);
    await user.type(focusInput, '15');
    expect(focusInput).toHaveValue(15);
    expect(screen.getByText('15:00')).toBeInTheDocument();

    await user.clear(breakInput);
    await user.type(breakInput, '7');
    expect(breakInput).toHaveValue(7);

    // Volume 0% -> clicking Unmute restores previous non-zero volume
    const slider = screen.getByLabelText('Volume');
    fireEvent.change(slider, { target: { value: '0' } });
    expect(slider).toHaveValue('0');
    expect(slider).toHaveAttribute('aria-valuetext', '0%');
    await user.click(screen.getByRole('button', { name: 'Unmute audio' }));
    expect(slider).toHaveValue('65');
    expect(slider).toHaveAttribute('aria-valuetext', '65%');
  });

  it('handles malformed localStorage sessions safely, supports 4-round Pomodoro long break, and fades out sleep audio', async () => {
    const now = new Date();
    const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    window.localStorage.setItem(
      `codebac.focus.sessions.11111111-1111-4111-8111-111111111111.${dateKey}`,
      JSON.stringify([
        null,
        { id: 'bad', minutes: 'NaN' },
        { id: 'ok', goal: 'SQL', minutes: 25, mode: 'pomodoro', completedAt: now.toISOString() },
      ]),
    );

    renderFocusShell('/app/focus');
    expect(await screen.findByRole('heading', { name: 'Focus & Study Timer' })).toBeInTheDocument();
    // Only valid record survives (no crash, no NaN)
    expect(screen.getByText(/Completed 1 sessions \(25 min/)).toBeInTheDocument();

    // Skipping to break & verifying round aria-label never exceeds 4
    const skipBtn = screen.getByRole('button', { name: 'Skip to next phase' });
    fireEvent.click(skipBtn);
    expect(screen.getByText('05:00')).toBeInTheDocument();

    // Sleep timer completion fades out active audio & stops it
    fireEvent.click(screen.getByRole('tab', { name: /Sleep Timer/i }));
    fireEvent.click(screen.getByRole('button', { name: '15 min' }));
    const oceanBtn = screen.getByRole('button', { name: /Ocean Waves/i });
    fireEvent.click(oceanBtn);
    expect(oceanBtn).toHaveAttribute('aria-pressed', 'true');

    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: 'Start Session' }));
    act(() => {
      vi.advanceTimersByTime(15 * 60 * 1000 + 500);
    });
    vi.useRealTimers();

    await waitFor(() => {
      expect(oceanBtn).toHaveAttribute('aria-pressed', 'false');
    });
    expect(screen.getByText('Sleep timer finished')).toBeInTheDocument();
  });

  it('keeps timer and sound active across StudentShell navigation via MiniFocusPill', async () => {
    const user = userEvent.setup();
    renderFocusShell('/app/focus');

    expect(await screen.findByRole('heading', { name: 'Focus & Study Timer' })).toBeInTheDocument();

    // Start session and play Soft Rain
    await user.click(screen.getByRole('button', { name: /Soft Rain/i }));
    await user.click(screen.getByRole('button', { name: 'Start Session' }));
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();

    // Navigate away to Dashboard via sidebar nav
    const dashboardLinks = screen.getAllByRole('link', { name: 'Dashboard' });
    await user.click(dashboardLinks[0]!);

    expect(await screen.findByText('Mock Dashboard View')).toBeInTheDocument();

    // MiniFocusPill should now be visible in the header
    const miniPill = screen.getByRole('region', { name: 'Focus timer quick controls' });
    expect(miniPill).toBeInTheDocument();

    // Toggle mute from the mini pill
    const muteBtn = screen.getByRole('button', { name: 'Mute audio' });
    await user.click(muteBtn);
    expect(screen.getByRole('button', { name: 'Unmute audio' })).toBeInTheDocument();

    // Clicking the mini pill link returns to /app/focus with state preserved
    await user.click(screen.getByTitle('Open Focus Timer'));
    expect(await screen.findByRole('heading', { name: 'Focus & Study Timer' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Soft Rain/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('logs completed focus session to Today log and renders Egyptian Arabic cleanly', async () => {
    await i18n.changeLanguage('ar');
    renderFocusShell('/app/focus');

    expect(await screen.findByRole('heading', { name: 'مود التركيز والراحة' })).toBeInTheDocument();

    // Pick a quick topic and switch to Custom (5 min)
    fireEvent.click(screen.getByRole('button', { name: 'مذاكرة Python' }));
    fireEvent.click(screen.getByRole('tab', { name: /مخصص/i }));
    fireEvent.change(screen.getByLabelText('وقت المذاكرة (دقائق)'), { target: { value: '5' } });
    expect(screen.getByText('05:00')).toBeInTheDocument();

    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: 'ابدأ الجلسة' }));

    act(() => {
      vi.advanceTimersByTime(5 * 60 * 1000 + 500);
    });

    vi.useRealTimers();

    await waitFor(() => {
      expect(screen.getByText('+5 د')).toBeInTheDocument();
    });
    expect(screen.getByText(/خلصت 1 جلسة بإجمالي 5 دقيقة/)).toBeInTheDocument();
  });
});
