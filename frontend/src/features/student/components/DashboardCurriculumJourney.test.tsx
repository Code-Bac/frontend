import { useEffect } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AppProviders } from '../../../app/providers/AppProviders';
import { useAuth } from '../../../app/providers/AuthProvider';
import i18n from '../../../i18n';
import { updateMockAccount } from '../../../mocks/handlers/auth';
import { DashboardCurriculumJourney } from './DashboardCurriculumJourney';

function StudentGate({ children }: { children: React.ReactNode }) {
  const { user, switchDevRole, isAuthenticated, isBootstrapping } = useAuth();
  const expectedEmail = 'youssef@codebac.eg';

  useEffect(() => {
    if (!isBootstrapping && user?.email !== expectedEmail) {
      void switchDevRole('student');
    }
  }, [isBootstrapping, switchDevRole, user?.email]);

  if (isBootstrapping || !isAuthenticated || user?.email !== expectedEmail) {
    return null;
  }
  return <>{children}</>;
}

function renderJourney(highlightLessonId?: string | null, unscopeGrade = true) {
  if (unscopeGrade) {
    updateMockAccount('11111111-1111-4111-8111-111111111111', (acc) => {
      acc.grade = undefined;
    });
  }
  const router = createMemoryRouter(
    [
      {
        path: '/app/dashboard',
        element: (
          <StudentGate>
            <DashboardCurriculumJourney highlightLessonId={highlightLessonId} />
          </StudentGate>
        ),
      },
      {
        path: '/app/lessons/:lessonId',
        element: <div data-testid="lesson-route">Lesson Route</div>,
      },
      {
        path: '/app/curriculum',
        element: <div data-testid="curriculum-route">Curriculum Route</div>,
      },
    ],
    { initialEntries: ['/app/dashboard'] },
  );

  const view = render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );

  return { ...view, router };
}

describe('DashboardCurriculumJourney (Horizontal Expanding Accordion)', () => {
  afterEach(async () => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    if (i18n.language !== 'en') {
      await i18n.changeLanguage('en');
    }
  });

  it('paginates to max 5 lessons, defaults active to first InProgress lesson, and omits old bottom inspector', async () => {
    renderJourney('l-loops-nested');

    // Wait for curriculum data to load (6 seeded lessons -> 1–5 of 6 on page 1)
    expect(await screen.findByText('1–5 of 6')).toBeInTheDocument();

    // No redundant bottom "Selected Lesson" bar
    expect(screen.queryByText(/selected lesson/i)).not.toBeInTheDocument();

    // Exactly 5 lesson triggers rendered on page 1
    const triggers = screen
      .getAllByRole('button')
      .filter((btn) => btn.hasAttribute('aria-expanded'));
    expect(triggers).toHaveLength(5);

    // First InProgress lesson ("Tracing Loops & Factorial Iteration") is expanded by default
    const activeTrigger = triggers.find((btn) => btn.getAttribute('aria-expanded') === 'true');
    expect(activeTrigger).toBeDefined();
    expect(activeTrigger).toHaveAccessibleName(/tracing loops & factorial iteration/i);

    // Expanded panel shows primary CTA and curriculum link
    expect(screen.getByRole('button', { name: /open lesson/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /full curriculum/i })).toHaveAttribute(
      'href',
      '/app/curriculum',
    );
  });

  it('expands a collapsed lesson in place on click and wires Open Lesson navigation', async () => {
    const user = userEvent.setup();
    const { router } = renderJourney('l-loops-nested');

    await screen.findByText('1–5 of 6');

    const varsTrigger = screen.getByRole('button', {
      name: /variables, data types & print formatting/i,
    });
    expect(varsTrigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(varsTrigger);
    expect(varsTrigger).toHaveAttribute('aria-expanded', 'true');

    // Previous active lesson collapsed
    expect(
      screen.getByRole('button', { name: /tracing loops & factorial iteration/i }),
    ).toHaveAttribute('aria-expanded', 'false');

    // Clicking Open Lesson navigates to that lesson's route
    await user.click(screen.getByRole('button', { name: /open lesson/i }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/app/lessons/l-py-vars');
    });
  });

  it('paginates with Prev/Next arrows and auto-expands a lesson on the new page', async () => {
    const user = userEvent.setup();
    renderJourney('l-loops-nested');

    await screen.findByText('1–5 of 6');
    const prevBtn = screen.getByRole('button', { name: /previous lessons/i });
    const nextBtn = screen.getByRole('button', { name: /next lessons/i });
    expect(prevBtn).toBeDisabled();
    expect(nextBtn).toBeEnabled();

    await user.click(nextBtn);
    expect(await screen.findByText('6 of 6')).toBeInTheDocument();
    expect(prevBtn).toBeEnabled();
    expect(nextBtn).toBeDisabled();

    // Only the 6th lesson is visible and expanded
    const sqlTrigger = screen.getByRole('button', { name: /sql queries, inner join & having/i });
    expect(sqlTrigger).toHaveAttribute('aria-expanded', 'true');

    // Going back restores page 1 with its InProgress lesson expanded
    await user.click(prevBtn);
    expect(await screen.findByText('1–5 of 6')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /tracing loops & factorial iteration/i }),
    ).toHaveAttribute('aria-expanded', 'true');
  });

  it('selects first InProgress or index 0 when filters change, and supports empty state reset', async () => {
    const user = userEvent.setup();
    renderJourney('l-loops-nested');

    await screen.findByText('1–5 of 6');

    // Filter to Completed -> 2 lessons, pagination hides, index 0 is expanded
    await user.click(screen.getByRole('button', { name: /^completed$/i }));
    expect(screen.queryByText('1–5 of 6')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /variables, data types & print formatting/i }),
    ).toHaveAttribute('aria-expanded', 'true');

    // Combine with Secondary 2 Part 1 (no Completed lessons) -> empty state with Reset filters button
    await user.click(screen.getByRole('button', { name: /secondary 2 part 1/i }));
    const resetBtn = await screen.findByRole('button', { name: /reset filters/i });
    expect(resetBtn).toBeInTheDocument();

    // Clicking reset restores all subjects & statuses and re-selects InProgress lesson
    await user.click(resetBtn);
    expect(await screen.findByText('1–5 of 6')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /tracing loops & factorial iteration/i }),
    ).toHaveAttribute('aria-expanded', 'true');
  });

  it('supports Enter/Space and ArrowLeft/ArrowRight navigation respecting LTR and RTL', async () => {
    const user = userEvent.setup();
    const { unmount } = renderJourney('l-loops-nested');

    await screen.findByText('1–5 of 6');

    // LTR: focus index 0 ("Variables...") -> Space expands it -> ArrowRight moves to index 1 ("Conditional Branching...")
    const firstTrigger = screen.getByRole('button', {
      name: /variables, data types & print formatting/i,
    });
    firstTrigger.focus();
    await user.keyboard(' ');
    expect(firstTrigger).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{ArrowRight}');
    const secondTrigger = screen.getByRole('button', {
      name: /conditional branching \(if \/ elif \/ else\)/i,
    });
    expect(secondTrigger).toHaveAttribute('aria-expanded', 'true');
    expect(secondTrigger).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(firstTrigger).toHaveAttribute('aria-expanded', 'true');
    expect(firstTrigger).toHaveFocus();

    // Crossing the 5-item page boundary via ArrowRight from index 4 -> page 2 (index 5)
    const fifthTrigger = screen.getByRole('button', {
      name: /binary search & logarithmic complexity/i,
    });
    fifthTrigger.focus();
    await user.keyboard('{ArrowRight}');
    expect(await screen.findByText('6 of 6')).toBeInTheDocument();
    const sixthTrigger = screen.getByRole('button', { name: /sql queries, inner join & having/i });
    expect(sixthTrigger).toHaveAttribute('aria-expanded', 'true');
    expect(sixthTrigger).toHaveFocus();
    unmount();

    // Regression: arrowing from an adjacent collapsed strip onto the already-expanded lesson moves focus immediately without leaving a stale pending focus ref
    const { unmount: unmountFocusCheck } = renderJourney('l-loops-nested');
    await screen.findByText('1–5 of 6');

    const loopsTrigger = screen.getByRole('button', {
      name: /tracing loops & factorial iteration/i,
    });
    expect(loopsTrigger).toHaveAttribute('aria-expanded', 'true');
    expect(loopsTrigger).toHaveAttribute('aria-disabled', 'true');

    const condTrigger = screen.getByRole('button', {
      name: /conditional branching \(if \/ elif \/ else\)/i,
    });
    condTrigger.focus();
    await user.keyboard('{ArrowRight}');
    expect(loopsTrigger).toHaveFocus();

    const funcTrigger = screen.getByRole('button', { name: /functions, parameters & scope/i });
    await user.click(funcTrigger);
    expect(funcTrigger).toHaveAttribute('aria-expanded', 'true');
    expect(loopsTrigger).not.toHaveFocus();
    unmountFocusCheck();

    // RTL (Arabic): ArrowLeft moves forward (next lesson), ArrowRight moves backward (previous lesson)
    await i18n.changeLanguage('ar');
    renderJourney('l-loops-nested');
    expect(await screen.findByText('1–5 من 6')).toBeInTheDocument();

    const rtlSection = screen.getByRole('heading', { name: /رحلة المنهج/i }).closest('section')!;
    const rtlTriggers = within(rtlSection)
      .getAllByRole('button')
      .filter((btn) => btn.hasAttribute('aria-expanded'));
    expect(rtlTriggers).toHaveLength(5);

    // Focus index 0, press Enter to expand, then ArrowLeft to advance to index 1 in RTL
    rtlTriggers[0]!.focus();
    await user.keyboard('{Enter}');
    expect(rtlTriggers[0]).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{ArrowLeft}');
    expect(rtlTriggers[1]).toHaveAttribute('aria-expanded', 'true');
    expect(rtlTriggers[1]).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(rtlTriggers[0]).toHaveAttribute('aria-expanded', 'true');
    expect(rtlTriggers[0]).toHaveFocus();
  });

  it('scopes First Baccalaureate student to Secondary 1 only (4 lessons, single subject badge, no pagination)', async () => {
    renderJourney('l-loops-nested', false);

    expect(
      await screen.findByRole('button', { name: /tracing loops & factorial iteration/i }),
    ).toHaveAttribute('aria-expanded', 'true');

    const triggers = screen
      .getAllByRole('button')
      .filter((btn) => btn.hasAttribute('aria-expanded'));
    expect(triggers).toHaveLength(4);
    expect(screen.queryByText(/secondary 2/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /all subjects/i })).not.toBeInTheDocument();
    expect(screen.getByText('Secondary 1')).toBeInTheDocument();
  });
});
