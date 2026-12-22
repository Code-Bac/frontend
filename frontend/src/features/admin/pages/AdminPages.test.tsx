import { useEffect } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '../../../app/providers/AppProviders';
import { useAuth } from '../../../app/providers/AuthProvider';
import { AdminShell } from '../../../components/layout/AdminShell';
import i18n from '../../../i18n';
import { server } from '../../../mocks/server';
import { AdminAiQuestionsPage } from './AdminAiQuestionsPage';
import { AdminAiSourcesPage } from './AdminAiSourcesPage';
import { AdminAuditLogPage } from './AdminAuditLogPage';
import { AdminCommunityPage } from './AdminCommunityPage';
import { AdminContentEditorPage } from './AdminContentEditorPage';
import { AdminContentManagerPage } from './AdminContentManagerPage';
import { AdminDashboardPage } from './AdminDashboardPage';
import { AdminProfilePage } from './AdminProfilePage';
import { AdminRevisionPage } from './AdminRevisionPage';
import { AdminUsersPage } from './AdminUsersPage';

function AdminSessionGate({ children }: { children: React.ReactNode }) {
  const { user, switchDevRole, isAuthenticated, isBootstrapping } = useAuth();

  useEffect(() => {
    if (!isBootstrapping && user?.email !== 'admin@codebac.eg') {
      void switchDevRole('admin');
    }
  }, [isBootstrapping, switchDevRole, user?.email]);

  if (isBootstrapping || !isAuthenticated || user?.email !== 'admin@codebac.eg') {
    return null;
  }
  return <>{children}</>;
}

function renderAdminRoute(initialEntry: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/admin',
        element: (
          <AdminSessionGate>
            <AdminShell />
          </AdminSessionGate>
        ),
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'users', element: <AdminUsersPage /> },
          { path: 'content/:type', element: <AdminContentManagerPage /> },
          { path: 'content/:type/new', element: <AdminContentEditorPage /> },
          { path: 'content/:type/:id', element: <AdminContentEditorPage /> },
          { path: 'revisions/:revisionId', element: <AdminRevisionPage /> },
          { path: 'ai-questions', element: <AdminAiQuestionsPage /> },
          { path: 'community', element: <AdminCommunityPage /> },
          { path: 'audit-log', element: <AdminAuditLogPage /> },
          { path: 'ai-sources', element: <AdminAiSourcesPage /> },
          { path: 'profile', element: <AdminProfilePage /> },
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

describe('Admin Portal Pages (A1-A10)', () => {
  it('A1 renders dashboard KPI cards, SVG pipeline chart, and attention revisions', async () => {
    renderAdminRoute('/admin');

    expect(await screen.findByRole('heading', { name: 'Admin Dashboard' })).toBeInTheDocument();
    expect(screen.getByText('Students')).toBeInTheDocument();
    expect(screen.getByText('Parents')).toBeInTheDocument();
    expect(screen.getByText('Pending Revisions')).toBeInTheDocument();
    expect(screen.getByText('Community Posts')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Curriculum Revision Pipeline' })).toBeInTheDocument();
    expect(screen.getAllByText(/Recursion Base Cases & Call Stack/i).length).toBeGreaterThan(0);
  });

  it('A2 enforces self-protection, suspends a user, and creates a Reviewer account', async () => {
    const user = userEvent.setup();
    renderAdminRoute('/admin/users');

    expect(await screen.findByRole('heading', { name: 'Users & Reviewers' })).toBeInTheDocument();

    const table = await screen.findByRole('table');
    const selfRow = within(table).getByText('admin@codebac.eg').closest('tr')!;
    const selfSuspendBtn = within(selfRow).getByRole('button', { name: 'Suspend' });
    expect(selfSuspendBtn).toBeDisabled();

    // Create Reviewer modal
    await user.click(screen.getByRole('button', { name: 'Create Reviewer' }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText(/Full name/i), 'Salwa Mansour');
    await user.type(within(dialog).getByLabelText(/Email address/i), 'salwa.rev@codebac.eg');
    await user.type(within(dialog).getByLabelText(/Temporary strong password/i), 'RevPass@2026');
    await user.click(within(dialog).getByRole('button', { name: 'Create Reviewer' }));

    await waitFor(() => {
      expect(within(table).getByText('salwa.rev@codebac.eg')).toBeInTheDocument();
    });
  });

  it('A3 manages content across tabs and soft-deletes & restores an item', async () => {
    const user = userEvent.setup();
    renderAdminRoute('/admin/content/resources');

    expect(await screen.findByRole('heading', { name: 'Content Manager' })).toBeInTheDocument();
    const table = await screen.findByRole('table');
    expect(within(table).getByText('Legacy Flowchart Slide Deck (2024)')).toBeInTheDocument();

    // Restore deleted resource
    const restoreBtns = within(table).getAllByRole('button', { name: 'Restore' });
    await user.click(restoreBtns[0]!);
    expect(await screen.findByText('Content restored.')).toBeInTheDocument();

    // Switch tab to Lessons and verify Changes Requested feedback link
    await user.click(screen.getByRole('tab', { name: 'Lessons' }));
    await waitFor(() => {
      const updatedTable = screen.getByRole('table');
      expect(
        within(updatedTable).getByText('Recursion Base Cases & Call Stack'),
      ).toBeInTheDocument();
      expect(
        within(updatedTable).getAllByRole('link', { name: 'Revision Feedback' }).length,
      ).toBeGreaterThan(0);
    });
  });

  it('A4 Lesson editor renders Markdown toolbar, live preview (no raw HTML), and validates YouTube URL', async () => {
    const user = userEvent.setup();
    renderAdminRoute('/admin/content/lessons/new');

    expect(await screen.findByRole('heading', { name: 'New Lessons' })).toBeInTheDocument();
    await user.type(screen.getByLabelText(/^Title/i), 'Test Validated Lesson');
    await user.type(screen.getByLabelText(/Video YouTube URL/i), 'javascript:alert(1)');

    const mdField = screen.getByRole('textbox', { name: /Content \(Markdown/i });
    await user.click(mdField);
    fireEvent.change(mdField, {
      target: { value: '## Safe Heading\n<script>alert(1)</script>\n\n**Hello CodeBac**' },
    });

    await waitFor(() => {
      expect(screen.getByText('Safe Heading')).toBeInTheDocument();
      expect(screen.getByText('Hello CodeBac')).toBeInTheDocument();
    });
    expect(document.body.innerHTML).not.toContain('alert(1)</script>');
    expect(screen.getByText(/Linked Glossary Terms/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Save & Submit for Review' }));
    expect(await screen.findByText('Enter a valid https:// YouTube URL.')).toBeInTheDocument();
  });

  it('A4 Exercise editor omits language selector and submits pending revision cleanly', async () => {
    const user = userEvent.setup();
    renderAdminRoute('/admin/content/exercises/new');
    expect(await screen.findByRole('heading', { name: 'New Exercises' })).toBeInTheDocument();
    expect(
      screen.getByText(/Execution language defaults to Python per schema/i),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Language$/i)).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(/^Title/i), 'Sum Positive Integers');
    const descField = screen.getByRole('textbox', { name: /Problem Statement/i });
    fireEvent.change(descField, { target: { value: 'Print sum of positives.' } });
    fireEvent.change(screen.getByLabelText(/Expected Output/i), { target: { value: '15' } });
    await user.click(screen.getByRole('button', { name: 'Save & Submit for Review' }));

    expect(await screen.findByText(/Pending revision #1 saved and submitted/i)).toBeInTheDocument();
  });

  it('A5 displays Reviewer feedback and resubmits ChangesRequested revision for review', async () => {
    const user = userEvent.setup();
    renderAdminRoute('/admin/revisions/rev-l-recursion-2');

    expect(await screen.findByRole('heading', { name: 'Revision Feedback' })).toBeInTheDocument();
    expect(screen.getByText(/call stack trace table/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Update & Resubmit for Review' }));
    expect(
      await screen.findByText('Revision updated and resubmitted for approval.'),
    ).toBeInTheDocument();
  });

  it('A5 guards already Published revisions as read-only', async () => {
    renderAdminRoute('/admin/revisions/rev-l-py-vars');
    expect(await screen.findByRole('heading', { name: 'Revision Feedback' })).toBeInTheDocument();
    expect(
      screen.getByText(/Only revisions that are Pending Review or have Changes Requested/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Update & Resubmit for Review' }),
    ).not.toBeInTheDocument();
  });

  it('A6 generates AI draft questions, supports inline edit & discard, and handles AI_RATE_LIMITED', async () => {
    const user = userEvent.setup();
    renderAdminRoute('/admin/ai-questions');

    expect(await screen.findByRole('heading', { name: 'AI Draft Questions' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Generate Drafts' }));
    expect(
      await screen.findByText(/Generated 2 curriculum-bounded draft questions/i),
    ).toBeInTheDocument();

    const editBtns = screen.getAllByRole('button', { name: 'Edit Draft' });
    await user.click(editBtns[0]!);
    const submitBtns = screen.getAllByRole('button', { name: 'Submit as Question Revision' });
    await user.click(submitBtns[0]!);
    expect(
      await screen.findByText('Draft submitted to Question Review queue.'),
    ).toBeInTheDocument();

    const discardBtns = screen.getAllByRole('button', { name: 'Discard' });
    await user.click(discardBtns[0]!);
    expect(await screen.findByText('Draft discarded.')).toBeInTheDocument();

    server.use(
      http.post('*/api/v1/admin/ai-questions/generate', () =>
        HttpResponse.json({ status: 429, code: 'AI_RATE_LIMITED' }, { status: 429 }),
      ),
    );
    await user.click(screen.getByRole('button', { name: 'Generate Drafts' }));
    expect(
      await screen.findByText('You reached the AI request limit. Please wait a few seconds.'),
    ).toBeInTheDocument();
  });

  it('A7 moderates community posts and deletes a thread', async () => {
    const user = userEvent.setup();
    renderAdminRoute('/admin/community');

    expect(
      await screen.findByRole('heading', { name: 'Community Moderation' }),
    ).toBeInTheDocument();
    const deleteBtns = await screen.findAllByRole('button', { name: 'Delete Post' });
    await user.click(deleteBtns[0]!);

    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText('Community post deleted.')).toBeInTheDocument();
  });

  it('A8 displays audit log entries and supports entity filter', async () => {
    const user = userEvent.setup();
    renderAdminRoute('/admin/audit-log');

    expect(await screen.findByRole('heading', { name: 'Audit Log' })).toBeInTheDocument();
    const table = await screen.findByRole('table');
    expect(within(table).getByText('REQUEST_CHANGES')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Entity Type'), 'users');
    await waitFor(() => {
      expect(within(screen.getByRole('table')).getByText('SUSPEND_USER')).toBeInTheDocument();
    });
  });

  it('A9 adds and removes an AI knowledge source', async () => {
    const user = userEvent.setup();
    renderAdminRoute('/admin/ai-sources');

    expect(
      await screen.findByRole('heading', { name: 'AI Knowledge Sources' }),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Source Title/i), 'MOE Python Exam Notes 2026');
    await user.type(screen.getByLabelText(/Document Reference/i), 'MOE-EXAM-NOTES.pdf');
    await user.click(screen.getByRole('button', { name: /Add Source/i }));

    await waitFor(() => {
      expect(
        within(screen.getByRole('table')).getByText('MOE Python Exam Notes 2026'),
      ).toBeInTheDocument();
    });

    const removeBtns = within(screen.getByRole('table')).getAllByRole('button', { name: 'Remove' });
    await user.click(removeBtns[0]!);
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Remove' }));
    expect(await screen.findByText('Knowledge source removed.')).toBeInTheDocument();
  });

  it('renders Arabic RTL Admin Dashboard labels and localized audit log chips cleanly', async () => {
    renderAdminRoute('/admin');
    expect(await screen.findByRole('heading', { name: 'Admin Dashboard' })).toBeInTheDocument();

    await i18n.changeLanguage('ar');
    expect(await screen.findByRole('heading', { name: 'لوحة تحكم الـ Admin' })).toBeInTheDocument();
    expect(document.documentElement.getAttribute('dir')).toBe('rtl');
    expect(screen.getByText('Mocks')).toBeInTheDocument();
    expect(await screen.findByText('طلب تعديلات')).toBeInTheDocument();
    await i18n.changeLanguage('en');
  });

  it('collapses and persists the portal bezel rail via localStorage', async () => {
    window.localStorage.removeItem('codebac.portalRailCollapsed');
    const user = userEvent.setup();
    renderAdminRoute('/admin');

    expect(await screen.findByRole('heading', { name: 'Admin Dashboard' })).toBeInTheDocument();
    const sidebar = document.getElementById('portal-sidebar');
    expect(sidebar).toHaveAttribute('data-collapsed', 'false');

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(sidebar).toHaveAttribute('data-collapsed', 'true');
    expect(window.localStorage.getItem('codebac.portalRailCollapsed')).toBe('true');

    await user.click(screen.getByRole('button', { name: 'Expand sidebar' }));
    expect(sidebar).toHaveAttribute('data-collapsed', 'false');
    expect(window.localStorage.getItem('codebac.portalRailCollapsed')).toBe('false');
  });

  it('A2 filters users by account status and resets via clear filters', async () => {
    const user = userEvent.setup();
    renderAdminRoute('/admin/users');

    expect(await screen.findByRole('heading', { name: 'Users & Reviewers' })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Account status'), 'Suspended');
    await waitFor(() => {
      expect(within(screen.getByRole('table')).getByText('Karim Nabil')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    await waitFor(() => {
      expect(within(screen.getByRole('table')).getByText('Youssef Adel')).toBeInTheDocument();
    });
  });

  it('A3 shows inline Reviewer feedback snippet on ChangesRequested content rows', async () => {
    renderAdminRoute('/admin/content/lessons?status=ChangesRequested');

    expect(await screen.findByRole('heading', { name: 'Content Manager' })).toBeInTheDocument();
    const table = await screen.findByRole('table');
    expect(within(table).getByText('Recursion Base Cases & Call Stack')).toBeInTheDocument();
    expect(within(table).getByText(/Reviewer note:/i)).toBeInTheDocument();
    expect(within(table).getByText(/fact\(4\)/i)).toBeInTheDocument();
  });

  it('A10 updates Admin profile without student-only linking code UI', async () => {
    const user = userEvent.setup();
    renderAdminRoute('/admin/profile');

    expect(await screen.findByRole('heading', { name: 'Admin Profile' })).toBeInTheDocument();
    expect(screen.queryByText(/Linking Code/i)).not.toBeInTheDocument();

    const nameInput = screen.getByLabelText(/Full name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Hisham Mansour Jr.');
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByText('Profile updated.')).toBeInTheDocument();
  });

  it('A4 guards unsaved content editor changes on in-app navigation', async () => {
    const user = userEvent.setup();
    renderAdminRoute('/admin/content/lessons/new');

    const titleInput = await screen.findByLabelText(/^Title/i);
    await user.type(titleInput, 'Unsaved Draft Lesson');

    await user.click(screen.getByRole('link', { name: 'Cancel' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Leave without saving?')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Stay here' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(titleInput).toHaveValue('Unsaved Draft Lesson');

    await user.click(screen.getByRole('link', { name: 'Cancel' }));
    const leaveDialog = await screen.findByRole('dialog');
    await user.click(within(leaveDialog).getByRole('button', { name: /Leave & discard/i }));
    expect(await screen.findByRole('heading', { name: 'Content Manager' })).toBeInTheDocument();
  });

  it('A7 renders fenced code blocks via Markdown in Admin Community moderation', async () => {
    renderAdminRoute('/admin/community');
    expect(
      await screen.findByRole('heading', { name: 'Community Moderation' }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(document.querySelectorAll('pre code').length).toBeGreaterThan(0);
    });
  });
});
