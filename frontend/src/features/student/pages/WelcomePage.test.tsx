import { useEffect } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '../../../app/providers/AppProviders';
import { useAuth } from '../../../app/providers/AuthProvider';
import { ClayAvatar } from '../../../components/ui';
import i18n from '../../../i18n';
import { WelcomePage } from './WelcomePage';

function StudentSessionGate({ children }: { children: React.ReactNode }) {
  const { user, switchDevRole, isAuthenticated, isBootstrapping } = useAuth();

  useEffect(() => {
    if (!isBootstrapping && user?.role !== 'Student') {
      void switchDevRole('student');
    }
  }, [isBootstrapping, switchDevRole, user?.role]);

  if (isBootstrapping || !isAuthenticated || user?.role !== 'Student') {
    return null;
  }
  return <>{children}</>;
}

function DashboardAvatarSpy() {
  const { user } = useAuth();
  return (
    <div>
      <span>Dashboard Destination</span>
      <span data-testid="saved-avatar-key">{user?.avatarKey}</span>
      <ClayAvatar avatarKey={user?.avatarKey} />
    </div>
  );
}

function renderWelcome() {
  const router = createMemoryRouter(
    [
      {
        path: '/app/welcome',
        element: (
          <StudentSessionGate>
            <WelcomePage />
          </StudentSessionGate>
        ),
      },
      {
        path: '/app/dashboard',
        element: <DashboardAvatarSpy />,
      },
    ],
    { initialEntries: ['/app/welcome'] },
  );

  void i18n.changeLanguage('en');

  return render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
}

describe('WelcomePage Soft 3D Clay Avatars', () => {
  it('renders 15 female and 15 male Soft 3D Clay avatars by gender and updates preview on selection', async () => {
    const user = userEvent.setup();
    renderWelcome();

    expect(
      await screen.findByRole('heading', { name: 'Complete your account' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Girl' }));
    const femaleButtons = screen.getAllByRole('button', { name: /^Character \d+$/ });
    expect(femaleButtons).toHaveLength(15);
    expect(femaleButtons[0]?.querySelector('svg[data-avatar-id]')).toHaveAttribute(
      'data-avatar-id',
      'female-1',
    );
    expect(femaleButtons[14]?.querySelector('svg[data-avatar-id]')).toHaveAttribute(
      'data-avatar-id',
      'female-15',
    );

    // Select female-7 and confirm both button state and header preview SVG update
    await user.click(femaleButtons[6]!);
    expect(femaleButtons[6]).toHaveAttribute('aria-pressed', 'true');
    const previewSvgAfterFemale = document.querySelector('svg[data-avatar-id]');
    expect(previewSvgAfterFemale).toHaveAttribute('data-avatar-id', 'female-7');

    // Switch to Male -> 15 male Soft 3D Clay avatars
    await user.click(screen.getByRole('button', { name: 'Boy' }));
    const maleButtons = screen.getAllByRole('button', { name: /^Character \d+$/ });
    expect(maleButtons).toHaveLength(15);
    expect(maleButtons[0]?.querySelector('svg[data-avatar-id]')).toHaveAttribute(
      'data-avatar-id',
      'male-1',
    );
    expect(maleButtons[14]?.querySelector('svg[data-avatar-id]')).toHaveAttribute(
      'data-avatar-id',
      'male-15',
    );

    await user.click(maleButtons[4]!);
    expect(maleButtons[4]).toHaveAttribute('aria-pressed', 'true');
    expect(document.querySelector('svg[data-avatar-id]')).toHaveAttribute(
      'data-avatar-id',
      'male-5',
    );
  });

  it('completes first-login setup with a chosen Soft 3D Clay avatar key', async () => {
    const user = userEvent.setup();
    renderWelcome();

    expect(
      await screen.findByRole('heading', { name: 'Complete your account' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Girl' }));
    const femaleButtons = screen.getAllByRole('button', { name: /^Character \d+$/ });
    await user.click(femaleButtons[2]!); // female-3
    await user.click(screen.getByRole('button', { name: /Next/i }));

    // Step 2: Location
    const govSelect = await screen.findByLabelText('Governorate');
    await user.selectOptions(govSelect, (govSelect as HTMLSelectElement).options[1]!.value);
    const citySelect = screen.getByLabelText('City');
    await user.selectOptions(citySelect, (citySelect as HTMLSelectElement).options[1]!.value);
    await user.type(screen.getByLabelText('School name'), 'Al-Orman Secondary');
    await user.click(screen.getByRole('button', { name: /Next/i }));

    // Step 3: Study
    const gradeSelect = await screen.findByLabelText('Grade');
    await user.selectOptions(gradeSelect, 'First Baccalaureate');
    await user.click(screen.getByRole('button', { name: /General/i }));
    await user.click(screen.getByRole('button', { name: /Next/i }));

    // Step 4: Finish
    await user.click(await screen.findByRole('button', { name: /Save and continue/i }));
    await waitFor(() => {
      expect(screen.getByText('Dashboard Destination')).toBeInTheDocument();
      expect(screen.getByTestId('saved-avatar-key')).toHaveTextContent('female-3');
    });
  });

  it('renders Soft 3D Clay keys with unique defs IDs, optional crown, and legacy ClayAvatar keys cleanly', () => {
    const { container } = render(
      <div>
        <ClayAvatar avatarKey="female-14" showCrown />
        <ClayAvatar avatarKey="female-14" />
        <ClayAvatar avatarKey="omar" />
      </div>,
    );
    const svgs = container.querySelectorAll('svg');
    expect(svgs).toHaveLength(3);
    expect(svgs[0]).toHaveAttribute('data-avatar-id', 'female-14');
    expect(svgs[0]).toHaveAttribute('viewBox', '0 0 120 120');
    expect(svgs[0]?.querySelector('.crown-float')).not.toBeNull();
    expect(svgs[1]).toHaveAttribute('data-avatar-id', 'female-14');
    expect(svgs[2]).toHaveAttribute('viewBox', '0 0 100 100');

    const gradientIds = Array.from(container.querySelectorAll('radialGradient[id^="skin-"]')).map(
      (el) => el.id,
    );
    expect(gradientIds).toHaveLength(2);
    expect(new Set(gradientIds).size).toBe(2);
  });
});
