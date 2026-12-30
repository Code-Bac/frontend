import { useEffect } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppProviders as RealAppProviders } from '../providers/AppProviders';
import { isPublicMarketingPath, useAuth } from '../providers/AuthProvider';
import { GuestOnly, RoleGuard } from './guards';
import { getDefaultRouteForUser } from './defaultRoute';
import { SystemErrorPage } from '../../features/auth/pages/SystemErrorPage';
import { env } from '../../lib/env';
import type { UserSummary } from '../../lib/api/types';
import { server } from '../../mocks/server';

function WithDevSession({
  role,
  children,
}: {
  role: 'student' | 'admin';
  children: React.ReactNode;
}) {
  const { switchDevRole, isAuthenticated, isBootstrapping } = useAuth();
  useEffect(() => {
    if (!isBootstrapping) {
      void switchDevRole(role);
    }
  }, [isBootstrapping, role, switchDevRole]);
  if (isBootstrapping || !isAuthenticated) {
    return null;
  }
  return <>{children}</>;
}

function SessionInjector({ user }: { user: UserSummary }) {
  const { setSessionFromLogin, isBootstrapping } = useAuth();
  useEffect(() => {
    if (!isBootstrapping) {
      setSessionFromLogin({
        accessToken: 'test-token',
        expiresIn: 1800,
        user,
        streak: { current: 1, longest: 1 },
        isFirstLogin: Boolean(user.isFirstLogin),
      });
    }
  }, [isBootstrapping, setSessionFromLogin, user]);
  return null;
}

describe('RoleGuard & GuestOnly routing', () => {
  it('redirects unauthenticated users to /login', async () => {
    render(
      <RealAppProviders>
        <MemoryRouter initialEntries={['/app/dashboard']}>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route element={<RoleGuard allowedRoles={['Student']} />}>
              <Route path="/app/dashboard" element={<div>Protected Student</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </RealAppProviders>,
    );

    expect(await screen.findByText('Login Screen')).toBeInTheDocument();
  });

  it('redirects Student visiting /admin to /403', async () => {
    render(
      <RealAppProviders>
        <MemoryRouter initialEntries={['/admin']}>
          <WithDevSession role="student">
            <Routes>
              <Route path="/403" element={<SystemErrorPage code="403" />} />
              <Route element={<RoleGuard allowedRoles={['Admin']} />}>
                <Route path="/admin" element={<div>Admin Area</div>} />
              </Route>
            </Routes>
          </WithDevSession>
        </MemoryRouter>
      </RealAppProviders>,
    );

    expect(await screen.findByText(/access denied/i)).toBeInTheDocument();
  });

  it.each<{
    label: string;
    user: UserSummary;
    expectedText: string;
  }>([
    {
      label: 'returning Student -> /app/dashboard',
      user: {
        id: 'u-stu',
        fullName: 'Youssef Adel',
        email: 'youssef@codebac.eg',
        role: 'Student',
        isFirstLogin: false,
      },
      expectedText: 'Target Student Dashboard',
    },
    {
      label: 'first-login Student -> /app/welcome',
      user: {
        id: 'u-new',
        fullName: 'Salma Tarek',
        email: 'salma@codebac.eg',
        role: 'Student',
        isFirstLogin: true,
      },
      expectedText: 'Target Student Welcome',
    },
    {
      label: 'Admin -> /admin',
      user: {
        id: 'u-adm',
        fullName: 'Hisham Mansour',
        email: 'admin@codebac.eg',
        role: 'Admin',
      },
      expectedText: 'Target Admin Home',
    },
    {
      label: 'Parent -> /parent',
      user: {
        id: 'u-par',
        fullName: 'Tarek Hassan',
        email: 'parent@codebac.eg',
        role: 'Parent',
      },
      expectedText: 'Target Parent Home',
    },
    {
      label: 'Reviewer -> /reviewer',
      user: {
        id: 'u-rev',
        fullName: 'Dina Samir',
        email: 'reviewer@codebac.eg',
        role: 'Reviewer',
      },
      expectedText: 'Target Reviewer Home',
    },
  ])('GuestOnly redirects $label', async ({ user, expectedText }) => {
    render(
      <RealAppProviders>
        <MemoryRouter initialEntries={['/login']}>
          <SessionInjector user={user} />
          <Routes>
            <Route element={<GuestOnly />}>
              <Route path="/login" element={<div>Guest Login Screen</div>} />
            </Route>
            <Route path="/app/dashboard" element={<div>Target Student Dashboard</div>} />
            <Route path="/app/welcome" element={<div>Target Student Welcome</div>} />
            <Route path="/admin" element={<div>Target Admin Home</div>} />
            <Route path="/parent" element={<div>Target Parent Home</div>} />
            <Route path="/reviewer" element={<div>Target Reviewer Home</div>} />
          </Routes>
        </MemoryRouter>
      </RealAppProviders>,
    );

    expect(await screen.findByText(expectedText)).toBeInTheDocument();
  });

  it('maps getDefaultRouteForUser deterministically for every role', () => {
    expect(
      getDefaultRouteForUser({
        id: '1',
        fullName: 'S',
        email: 's@codebac.eg',
        role: 'Student',
        isFirstLogin: true,
      }),
    ).toBe('/app/welcome');
    expect(
      getDefaultRouteForUser({
        id: '2',
        fullName: 'S2',
        email: 's2@codebac.eg',
        role: 'Student',
        isFirstLogin: false,
      }),
    ).toBe('/app/dashboard');
    expect(
      getDefaultRouteForUser({ id: '3', fullName: 'A', email: 'a@codebac.eg', role: 'Admin' }),
    ).toBe('/admin');
    expect(
      getDefaultRouteForUser({ id: '4', fullName: 'P', email: 'p@codebac.eg', role: 'Parent' }),
    ).toBe('/parent');
    expect(
      getDefaultRouteForUser({ id: '5', fullName: 'R', email: 'r@codebac.eg', role: 'Reviewer' }),
    ).toBe('/reviewer');
  });

  it('identifies public marketing paths across root and sub-path deployments', () => {
    expect(isPublicMarketingPath('/', '/')).toBe(true);
    expect(isPublicMarketingPath('/privacy/', '/')).toBe(true);
    expect(isPublicMarketingPath('/terms', '/')).toBe(true);
    expect(isPublicMarketingPath('/codebac/', '/codebac/')).toBe(true);
    expect(isPublicMarketingPath('/codebac/privacy', '/codebac/')).toBe(true);
    expect(isPublicMarketingPath('/login', '/')).toBe(false);
    expect(isPublicMarketingPath('/app/dashboard', '/')).toBe(false);
    expect(isPublicMarketingPath('/codebac/app/dashboard', '/codebac/')).toBe(false);
  });

  it('defers /auth/refresh on / when mocks are off, then bootstraps exactly once on entering RoleGuard without premature redirect', async () => {
    const user = userEvent.setup();
    const useMocksSpy = vi.spyOn(env, 'useMocks', 'get').mockReturnValue(false);
    let refreshCalls = 0;
    let meCalls = 0;

    server.use(
      http.post('*/api/v1/auth/refresh', () => {
        refreshCalls += 1;
        return HttpResponse.json({
          accessToken: 'cookie-restored-token',
          expiresIn: 1800,
          streak: { current: 4, longest: 7 },
          isFirstLogin: false,
        });
      }),
      http.get('*/api/v1/users/me', () => {
        meCalls += 1;
        return HttpResponse.json({
          id: 'u-stu',
          fullName: 'Youssef Adel',
          email: 'youssef@codebac.eg',
          role: 'Student',
          isFirstLogin: false,
        });
      }),
    );

    try {
      render(
        <RealAppProviders>
          <MemoryRouter initialEntries={['/']}>
            <Routes>
              <Route path="/" element={<Link to="/app/dashboard">Go Dashboard</Link>} />
              <Route path="/login" element={<div>Login Screen</div>} />
              <Route element={<RoleGuard allowedRoles={['Student']} />}>
                <Route path="/app/dashboard" element={<div>Protected Student</div>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </RealAppProviders>,
      );

      expect(screen.getByRole('link', { name: 'Go Dashboard' })).toBeInTheDocument();
      await new Promise((r) => setTimeout(r, 30));
      expect(refreshCalls).toBe(0);
      expect(meCalls).toBe(0);

      await user.click(screen.getByRole('link', { name: 'Go Dashboard' }));
      expect(await screen.findByText('Protected Student')).toBeInTheDocument();
      expect(screen.queryByText('Login Screen')).not.toBeInTheDocument();

      await waitFor(() => {
        expect(refreshCalls).toBe(1);
        expect(meCalls).toBe(1);
      });
    } finally {
      useMocksSpy.mockRestore();
    }
  });
});
