import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AppProviders } from '../../app/providers/AppProviders';
import { RouteTitleSync } from '../../app/router/RouteTitleSync';
import i18n from '../../i18n';
import { LandingPage } from './LandingPage';
import { LegalPage } from './LegalPage';

function RegisterQueryProbe() {
  const loc = useLocation();
  return <div data-testid="register-target">{`${loc.pathname}${loc.search}`}</div>;
}

describe('Phase 5 — Landing & Auth Polish', () => {
  afterEach(async () => {
    if (i18n.language !== 'en') {
      await i18n.changeLanguage('en');
    }
  });

  it('opens mobile navigation Drawer on LandingPage and routes #join-cta email to /register?email=', async () => {
    const user = userEvent.setup();
    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/register" element={<RegisterQueryProbe />} />
          </Routes>
        </MemoryRouter>
      </AppProviders>,
    );

    const openMenuBtn = screen.getByRole('button', { name: 'Open menu' });
    await user.click(openMenuBtn);

    const drawer = await screen.findByRole('dialog');
    expect(within(drawer).getByText('Page Sections')).toBeInTheDocument();
    expect(within(drawer).getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login');
    expect(within(drawer).getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute(
      'href',
      '/privacy',
    );
    expect(within(drawer).getByRole('link', { name: 'Terms of Use' })).toHaveAttribute(
      'href',
      '/terms',
    );

    const tracksLink = within(drawer).getAllByRole('link')[0]!;
    expect(tracksLink).toHaveAttribute('href', '#tracks');
    await user.click(tracksLink);
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    // Submit #join-cta email form
    const emailInput = await screen.findByPlaceholderText(/Enter your student email/i);
    await user.type(emailInput, 'ali@codebac.eg');
    await user.click(screen.getByRole('button', { name: /Join <CodeBac\/> Free/i }));

    expect(await screen.findByTestId('register-target')).toHaveTextContent(
      '/register?email=ali%40codebac.eg',
    );
  });

  it('renders standalone Privacy Policy and Terms of Use pages in EN and AR', async () => {
    const { unmount } = render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <AppProviders>
            <LegalPage kind="privacy" />
          </AppProviders>
        </I18nextProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Privacy Policy' })).toBeInTheDocument();
    expect(screen.getByText(/Source Code & AI Tutor Privacy/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Terms of Use' })).toHaveAttribute('href', '/terms');
    unmount();

    await i18n.changeLanguage('ar');
    render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <AppProviders>
            <LegalPage kind="terms" />
          </AppProviders>
        </I18nextProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'شروط الاستخدام' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'سياسة الخصوصية' })).toHaveAttribute(
      'href',
      '/privacy',
    );
  });

  it('updates document.title dynamically per route and language', async () => {
    const renderTitle = (path: string) =>
      render(
        <I18nextProvider i18n={i18n}>
          <MemoryRouter initialEntries={[path]}>
            <RouteTitleSync />
          </MemoryRouter>
        </I18nextProvider>,
      );

    const r1 = renderTitle('/');
    expect(document.title).toContain('Egyptian Baccalaureate CS Platform');
    r1.unmount();

    const r2 = renderTitle('/admin/revisions');
    expect(document.title).toBe('Revisions Queue — <CodeBac/>');
    r2.unmount();

    const r3 = renderTitle('/parent/reports');
    expect(document.title).toBe('Weekly Report — <CodeBac/>');
    r3.unmount();

    const r4 = renderTitle('/reviewer/history');
    expect(document.title).toBe('Review History — <CodeBac/>');

    await i18n.changeLanguage('ar');
    await waitFor(() => {
      expect(document.title).toBe('سجل المراجعات — <CodeBac/>');
    });
    r4.unmount();
  });
});
