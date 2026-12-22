import { useEffect } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '../../../app/providers/AppProviders';
import { useAuth } from '../../../app/providers/AuthProvider';
import { ReviewerShell } from '../../../components/layout/ReviewerShell';
import i18n from '../../../i18n';
import { server } from '../../../mocks/server';
import { ReviewerHistoryPage } from './ReviewerHistoryPage';
import { ReviewerProfilePage } from './ReviewerProfilePage';
import { ReviewerQueuePage } from './ReviewerQueuePage';
import { ReviewerRevisionDetailPage } from './ReviewerRevisionDetailPage';

function ReviewerSessionGate({ children }: { children: React.ReactNode }) {
  const { user, switchDevRole, isAuthenticated, isBootstrapping } = useAuth();

  useEffect(() => {
    if (!isBootstrapping && user?.email !== 'reviewer@codebac.eg') {
      void switchDevRole('reviewer');
    }
  }, [isBootstrapping, switchDevRole, user?.email]);

  if (isBootstrapping || !isAuthenticated || user?.email !== 'reviewer@codebac.eg') {
    return null;
  }
  return <>{children}</>;
}

function renderReviewerRoute(initialEntry: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/reviewer',
        element: (
          <ReviewerSessionGate>
            <ReviewerShell />
          </ReviewerSessionGate>
        ),
        children: [
          { index: true, element: <ReviewerQueuePage /> },
          { path: 'history', element: <ReviewerHistoryPage /> },
          { path: 'revisions/:revisionId', element: <ReviewerRevisionDetailPage /> },
          { path: 'profile', element: <ReviewerProfilePage /> },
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

describe('Reviewer Portal', () => {
  it('displays pending revisions queue and supports status, type, and search filters', async () => {
    const user = userEvent.setup();
    renderReviewerRoute('/reviewer');

    expect(
      await screen.findByRole('heading', { name: 'Content Review Queue' }),
    ).toBeInTheDocument();

    const table = await screen.findByRole('table');
    expect(within(table).getByText('Binary Search Trace Mastery Quiz')).toBeInTheDocument();

    // Toggle to Changes Requested KPI filter
    await user.click(screen.getByRole('button', { name: /Changes Requested/i }));
    expect(
      await within(await screen.findByRole('table')).findByText(
        'Recursion Base Cases & Call Stack',
      ),
    ).toBeInTheDocument();

    // Filter by All + Content type Lessons + Search
    await user.selectOptions(screen.getByLabelText('Revision status'), 'All');
    await user.selectOptions(screen.getByLabelText('Content type'), 'lessons');
    await user.type(screen.getByLabelText('Search revision title or parent...'), 'Variables');
    expect(
      await within(await screen.findByRole('table')).findByText(
        'Variables, Data Types & Print Formatting',
      ),
    ).toBeInTheDocument();
  });

  it('requires comment to request changes and submits feedback', async () => {
    const user = userEvent.setup();
    renderReviewerRoute('/reviewer/revisions/rev-q-pending-1');

    expect(await screen.findByText(/Reviewers cannot directly edit content/i)).toBeInTheDocument();

    // Missing comment triggers inline validation
    await user.click(screen.getByRole('button', { name: 'Request Changes' }));
    expect(
      await screen.findByText(/Enter a clear feedback comment before requesting changes/i),
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText(/Feedback comment/i),
      'Please verify option B wording against page 47.',
    );
    await user.click(screen.getByRole('button', { name: 'Request Changes' }));
    expect(
      await screen.findByText('Changes requested. Feedback sent to Admin.'),
    ).toBeInTheDocument();
  });

  it('renders raw JSON toggle and approves & publishes a pending revision via modal', async () => {
    const user = userEvent.setup();
    renderReviewerRoute('/reviewer/revisions/rev-quiz-pending-2');

    expect(
      await screen.findByRole('heading', { name: 'Binary Search Trace Mastery Quiz' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Inspect Raw JSON Payload' }));
    expect(screen.getByText(/"scorePolicy": "Highest"/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Approve & Publish' }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Approve & Publish' }));

    expect(await screen.findByText('Revision approved and published.')).toBeInTheDocument();
  });

  it('closes Approve modal cleanly and refreshes state on 409 REVISION_NOT_PENDING', async () => {
    const user = userEvent.setup();
    renderReviewerRoute('/reviewer/revisions/rev-quiz-pending-2');

    expect(
      await screen.findByRole('heading', { name: 'Binary Search Trace Mastery Quiz' }),
    ).toBeInTheDocument();

    server.use(
      http.post('*/api/v1/review/revisions/rev-quiz-pending-2/approve', () =>
        HttpResponse.json({ status: 409, code: 'REVISION_NOT_PENDING' }, { status: 409 }),
      ),
    );

    await user.click(screen.getByRole('button', { name: 'Approve & Publish' }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Approve & Publish' }));

    expect(
      await screen.findByText('This revision is no longer pending review.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders Reviewer profile with shared Account Details copy (not Admin label)', async () => {
    renderReviewerRoute('/reviewer/profile');
    expect(await screen.findByRole('heading', { name: 'Reviewer Profile' })).toBeInTheDocument();
    expect(screen.getByText('Role: Reviewer')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Account Details' })).toBeInTheDocument();
    expect(screen.queryByText('Admin Account Details')).not.toBeInTheDocument();
  });

  it('renders human field labels, quick feedback chips, and Egyptian Arabic copy on revision detail', async () => {
    const user = userEvent.setup();
    renderReviewerRoute('/reviewer/revisions/rev-q-pending-1');

    expect(await screen.findByText('Question Prompt')).toBeInTheDocument();
    expect(screen.getByText('Answer Options')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Syllabus accuracy' }));
    expect(screen.getByLabelText(/Feedback comment/i)).toHaveValue(
      '- Please verify alignment with the official Egyptian Baccalaureate syllabus.',
    );

    await i18n.changeLanguage('ar');
    expect(await screen.findByText('نص السؤال')).toBeInTheDocument();
    expect(screen.getByText('الاختيارات')).toBeInTheDocument();
    await i18n.changeLanguage('en');
  });

  it('guards unsaved Reviewer feedback comment when navigating back to queue', async () => {
    const user = userEvent.setup();
    renderReviewerRoute('/reviewer/revisions/rev-q-pending-1');

    const commentBox = await screen.findByLabelText(/Feedback comment/i);
    await user.type(commentBox, 'Please double check edge case output.');

    await user.click(screen.getByRole('link', { name: /Back to Review Queue|Back to queue/i }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Leave without saving?')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Stay here' }));
    expect(commentBox).toHaveValue('Please double check edge case output.');
  });

  it('Phase 4: Queue displays productivity stats and clears URL search query', async () => {
    const user = userEvent.setup();
    renderReviewerRoute('/reviewer?q=Binary');

    expect(
      await screen.findByRole('heading', { name: 'Content Review Queue' }),
    ).toBeInTheDocument();
    expect(await screen.findByText(/Reviewed today:/i)).toBeInTheDocument();
    expect(screen.getByText(/This week:/i)).toBeInTheDocument();

    const clearBtn = await screen.findByRole('button', { name: 'Clear filters' });
    await user.click(clearBtn);
    expect(screen.getByLabelText('Search revision title or parent...')).toHaveValue('');
  });

  it('Phase 4: Reviewer History lists past decisions and filters by Changes Requested', async () => {
    const user = userEvent.setup();
    renderReviewerRoute('/reviewer/history');

    expect(
      await screen.findByRole('heading', { name: 'Review Decision History' }),
    ).toBeInTheDocument();
    const table = await screen.findByRole('table');
    expect(within(table).getByText('Recursion Base Cases & Call Stack')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Changes Requested' }));
    expect(
      await within(await screen.findByRole('table')).findByText(
        'Recursion Base Cases & Call Stack',
      ),
    ).toBeInTheDocument();
  });

  it('Phase 4: Revision Detail renders student preview, decision history, shortcuts, and sequential open-next flow', async () => {
    const user = userEvent.setup();
    renderReviewerRoute('/reviewer/revisions/rev-q-pending-1');

    expect(await screen.findByText('Student-Facing Preview')).toBeInTheDocument();
    expect(screen.getByText('Correct Answer')).toBeInTheDocument();
    expect(screen.getByText('Revision & Decision History')).toBeInTheDocument();

    // Shortcut R focuses the feedback textarea
    await user.keyboard('r');
    expect(screen.getByLabelText(/Feedback comment/i)).toHaveFocus();

    // Move focus off textarea and press A to open Approve modal
    await user.tab();
    (document.activeElement as HTMLElement | null)?.blur();
    await user.keyboard('a');
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    // Sequential open-next flow
    const openNext = screen.getByLabelText(/Open next pending after decision/i);
    await user.click(openNext);
    await user.click(screen.getByRole('button', { name: 'Approve & Publish' }));
    const confirmDialog = await screen.findByRole('dialog');
    await user.click(within(confirmDialog).getByRole('button', { name: 'Approve & Publish' }));

    expect(await screen.findByText('Revision approved and published.')).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'Binary Search Trace Mastery Quiz' }),
    ).toBeInTheDocument();
  });

  it('Phase 4 regression: returns to /reviewer when approve response explicitly has nextPendingRevisionId: null', async () => {
    const user = userEvent.setup();
    server.use(
      http.post('*/api/v1/review/revisions/rev-q-pending-1/approve', () =>
        HttpResponse.json({
          revisionId: 'rev-q-pending-1',
          contentType: 'questions',
          contentId: 'q-pending-1',
          title: 'Pending Q',
          parentTitle: 'Lesson',
          revisionNumber: 1,
          status: 'Published',
          createdByName: 'Hisham Mansour',
          createdAt: '2026-12-08T10:00:00Z',
          reviewedAt: '2026-12-22T10:00:00Z',
          reviewerFeedback: null,
          nextPendingRevisionId: null,
        }),
      ),
    );
    renderReviewerRoute('/reviewer/revisions/rev-q-pending-1');

    const openNext = await screen.findByLabelText(/Open next pending after decision/i);
    await user.click(openNext);
    await user.click(screen.getByRole('button', { name: 'Approve & Publish' }));
    const confirmDialog = await screen.findByRole('dialog');
    await user.click(within(confirmDialog).getByRole('button', { name: 'Approve & Publish' }));

    expect(
      await screen.findByRole('heading', { name: 'Content Review Queue' }),
    ).toBeInTheDocument();
  });
});
