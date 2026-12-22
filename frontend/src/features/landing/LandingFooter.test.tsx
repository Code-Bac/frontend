import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import i18n from '../../i18n';
import { LandingFooter } from './LandingFooter';

describe('LandingFooter', () => {
  afterEach(async () => {
    vi.restoreAllMocks();
    if (i18n.language !== 'en') {
      await i18n.changeLanguage('en');
    }
  });

  it('renders 4 footer columns in English with vertical Pages list and clean info modals', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <LandingFooter />
        </I18nextProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('Pages')).toBeInTheDocument();
    expect(screen.getByText('Grade Levels')).toBeInTheDocument();
    expect(screen.getByText('My Account')).toBeInTheDocument();
    expect(screen.getByText('Baccalaureate Year 1')).toBeInTheDocument();
    expect(screen.getByText('Baccalaureate Year 2')).toBeInTheDocument();

    const pagesList = screen.getByTestId('footer-pages-list');
    expect(pagesList.className).toContain('flex-col');
    expect(pagesList.className).not.toContain('grid-cols-2');

    const expectedPageHrefs = [
      '#heroSection',
      '#tracks',
      '#sandbox',
      '#flashcards',
      '#workspace-preview',
      '#faq',
    ];
    const pageLinks = within(pagesList).getAllByRole('link');
    expect(pageLinks.map((link) => link.getAttribute('href'))).toEqual(expectedPageHrefs);

    expect(screen.getByRole('link', { name: 'Create Account' })).toHaveAttribute(
      'href',
      '/register',
    );
    expect(screen.getByRole('link', { name: 'Log In' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: 'Student Community' })).toHaveAttribute(
      'href',
      '/app/community',
    );

    await user.click(screen.getByRole('button', { name: 'Privacy Policy' }));
    const privacyDialog = screen.getByRole('dialog');
    expect(within(privacyDialog).getByText('Platform Info')).toBeInTheDocument();
    expect(privacyDialog).not.toHaveTextContent(/for i in range/i);
    expect(privacyDialog).toHaveTextContent(/AI Tutor chats/i);
    expect(within(privacyDialog).getByRole('link', { name: 'Read full policy' })).toHaveAttribute(
      'href',
      '/privacy',
    );
    await user.click(within(privacyDialog).getAllByRole('button', { name: /close/i })[0]!);

    await user.click(screen.getByRole('button', { name: 'Terms of Use' }));
    expect(screen.getByRole('dialog')).toHaveTextContent(
      /Egyptian Baccalaureate Computer Science/i,
    );
    expect(
      within(screen.getByRole('dialog')).getByRole('link', { name: 'Read full terms' }),
    ).toHaveAttribute('href', '/terms');
    await user.click(
      within(screen.getByRole('dialog')).getAllByRole('button', { name: /close/i })[0]!,
    );

    expect(screen.queryByRole('button', { name: /YouTube/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Instagram/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Facebook/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /TikTok/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /WhatsApp/i })).not.toBeInTheDocument();
  });

  it('renders Arabic footer layout, year levels, and vertical Pages list cleanly', async () => {
    await i18n.changeLanguage('ar');
    render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <LandingFooter />
        </I18nextProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('الصفحات')).toBeInTheDocument();
    expect(screen.getByText('الصف الدراسي')).toBeInTheDocument();
    expect(screen.getByText('حسابي')).toBeInTheDocument();
    expect(screen.getByText('سنة أولى بكالوريا')).toBeInTheDocument();
    expect(screen.getByText('سنة تانية بكالوريا')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /واتساب/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'مجتمع الطلاب' })).toHaveAttribute(
      'href',
      '/app/community',
    );
  });
});
