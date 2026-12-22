import { useEffect } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProviders } from '../../../app/providers/AppProviders';
import { useAuth } from '../../../app/providers/AuthProvider';
import i18n from '../../../i18n';
import { GlossaryPage } from './GlossaryPage';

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

function renderGlossary(initialEntry = '/app/glossary') {
  const router = createMemoryRouter(
    [
      {
        path: '/app/glossary',
        element: (
          <StudentGate>
            <GlossaryPage />
          </StudentGate>
        ),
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

describe('GlossaryPage', () => {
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

  it('renders bilingual flip cards by default, toggles to list view, and flips cards', async () => {
    const user = userEvent.setup();
    renderGlossary();

    expect(await screen.findByRole('heading', { name: 'Bilingual Glossary' })).toBeInTheDocument();
    const cardsBtn = screen.getByRole('button', { name: /flip cards/i });
    const listBtn = screen.getByRole('button', { name: /^list$/i });

    expect(cardsBtn).toHaveAttribute('aria-pressed', 'true');
    const varCard = await screen.findByRole('button', { name: /Variable/i });
    expect(varCard).toHaveAttribute('aria-pressed', 'false');

    await user.click(varCard);
    expect(varCard).toHaveAttribute('aria-pressed', 'true');

    await user.click(listBtn);
    expect(listBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByText('Variable').length).toBeGreaterThan(0);
  });

  it('supports debounced search and shows empty state when no terms match', async () => {
    const user = userEvent.setup();
    renderGlossary();

    const searchInput = await screen.findByPlaceholderText(/search terms or definitions/i);
    await user.type(searchInput, 'zzzz-nonexistent-term');

    await waitFor(
      () => {
        expect(screen.getByText('No matching terms')).toBeInTheDocument();
      },
      { timeout: 1500 },
    );
  });
});
