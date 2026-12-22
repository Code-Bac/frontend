import { useEffect } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AppProviders } from '../../../app/providers/AppProviders';
import { useAuth } from '../../../app/providers/AuthProvider';
import i18n from '../../../i18n';
import { CommunityListPage, CommunityNewPostPage, CommunityPostDetailPage } from './CommunityPages';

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

function renderCommunityRoute(initialPath = '/app/community') {
  const router = createMemoryRouter(
    [
      {
        path: '/app/community',
        element: (
          <StudentGate>
            <CommunityListPage />
          </StudentGate>
        ),
      },
      {
        path: '/app/community/new',
        element: (
          <StudentGate>
            <CommunityNewPostPage />
          </StudentGate>
        ),
      },
      {
        path: '/app/community/:postId',
        element: (
          <StudentGate>
            <CommunityPostDetailPage />
          </StudentGate>
        ),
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

describe('Social Q&A Community Pages', () => {
  afterEach(async () => {
    window.localStorage.clear();
    if (i18n.language !== 'en') {
      await i18n.changeLanguage('en');
    }
  });

  it('renders rich social feed cards with code previews, expands inline composer with code block, and publishes a new question', async () => {
    const user = userEvent.setup();
    renderCommunityRoute('/app/community');

    expect(await screen.findByRole('heading', { name: 'Student Community' })).toBeInTheDocument();
    expect(
      await screen.findByText(/ليه اللوب بتاعة المضروب \(factorial\) بتطلع 24 بدل 120/),
    ).toBeInTheDocument();

    // Dynamic Discovery rail & code preview are visible
    expect(screen.getByRole('heading', { name: 'Top Helpers' })).toBeInTheDocument();
    expect(screen.getAllByText(/def factorial\(n\):/i).length).toBeGreaterThan(0);

    // Click quick "Add code snippet" button on collapsed inline composer
    await user.click(screen.getByRole('button', { name: 'Add code snippet' }));

    const titleInput = screen.getByLabelText('Question title');
    const detailsInput = screen.getByLabelText('Details & what you tried');
    const codeInput = screen.getByLabelText('Paste or write your code here...');

    await user.type(titleInput, 'How do I loop over a 2D list in Python?');
    await user.type(detailsInput, 'I tried looping over rows but got an index error.');
    await user.type(codeInput, 'for row in grid:\n    print(row)');

    // Preview shows combined Markdown before publishing
    await user.click(screen.getByRole('button', { name: 'Preview' }));
    expect(screen.getByText('How do I loop over a 2D list in Python?')).toBeInTheDocument();
    expect(screen.getByText(/for row in grid:/)).toBeInTheDocument();

    // Publish directly from composer (auto-attaching the code draft)
    await user.click(screen.getByRole('button', { name: 'Post question' }));

    expect(await screen.findByText('How do I loop over a 2D list in Python?')).toBeInTheDocument();
    expect(screen.getByText(/for row in grid:/)).toBeInTheDocument();
  });

  it('supports likes, bookmarks with Saved filter, Needs answer filter, and live search', async () => {
    const user = userEvent.setup();
    renderCommunityRoute('/app/community');

    const firstHeading = await screen.findByText(
      /ليه اللوب بتاعة المضروب \(factorial\) بتطلع 24 بدل 120/,
    );
    const firstCard = firstHeading.closest('article')!;

    // Toggle Like (3 -> 4)
    const likeBtn = within(firstCard).getByRole('button', { name: /3/ });
    expect(likeBtn).toHaveAttribute('aria-pressed', 'false');
    await user.click(likeBtn);
    await waitFor(() => {
      expect(within(firstCard).getByRole('button', { name: /4/ })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    });

    // Bookmark the post and verify under "Saved" filter
    await user.click(within(firstCard).getByRole('button', { name: 'Save' }));
    await user.click(screen.getByRole('button', { name: /Saved/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/ليه اللوب بتاعة المضروب \(factorial\) بتطلع 24 بدل 120/),
      ).toBeInTheDocument();
      expect(screen.queryByText(/إمتى أستخدم HAVING بدل WHERE/)).not.toBeInTheDocument();
    });

    // Switch to "Needs answer" filter -> shows unanswered CSS Flexbox question
    await user.click(screen.getByRole('button', { name: 'Needs answer' }));
    expect(
      await screen.findByText(/إزاي أخلي الزرار في نص الكارت بالظبط باستخدام CSS Flexbox/),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/ليه اللوب بتاعة المضروب \(factorial\) بتطلع 24 بدل 120/),
    ).not.toBeInTheDocument();

    // Switch back to All and test live search input
    await user.click(screen.getByRole('button', { name: 'All' }));
    const searchInput = screen.getByLabelText('Search questions, code snippets, or students...');
    await user.type(searchInput, 'HAVING');

    await waitFor(() => {
      expect(screen.getByText(/إمتى أستخدم HAVING بدل WHERE/)).toBeInTheDocument();
      expect(
        screen.queryByText(/إزاي أخلي الزرار في نص الكارت بالظبط باستخدام CSS Flexbox/),
      ).not.toBeInTheDocument();
    });
  });

  it('supports thread detail social replies with code blocks, answer likes, and moving best answer to another reply', async () => {
    const user = userEvent.setup();
    renderCommunityRoute('/app/community/post-1');

    expect(
      await screen.findByRole('heading', {
        name: /ليه اللوب بتاعة المضروب \(factorial\) بتطلع 24 بدل 120/,
      }),
    ).toBeInTheDocument();

    // Add a reply with a code block
    await user.type(
      screen.getByLabelText('Write your answer'),
      'You can also test range(1, 6) in the sandbox.',
    );
    await user.click(screen.getByRole('button', { name: 'Add code' }));
    await user.type(
      screen.getByLabelText('Paste or write your code here...'),
      'print(list(range(1, 6)))',
    );
    await user.click(screen.getByRole('button', { name: 'Post answer' }));

    const newAnswerText = await screen.findByText(/You can also test range\(1, 6\) in the sandbox/);
    expect(newAnswerText).toBeInTheDocument();
    expect(screen.getByText(/print\(list\(range\(1, 6\)\)\)/)).toBeInTheDocument();

    // Toggle Like on the newly posted answer (0 -> 1)
    const newAnswerCard = newAnswerText.closest('article')!;
    const ansLikeBtn = within(newAnswerCard).getByRole('button', { name: /0/ });
    expect(ansLikeBtn).toHaveAttribute('aria-pressed', 'false');
    await user.click(ansLikeBtn);
    await waitFor(() => {
      expect(within(newAnswerCard).getByRole('button', { name: /1/ })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    });

    // Post author (Youssef) moves Best Answer specifically onto the new answer card
    await user.click(within(newAnswerCard).getByRole('button', { name: 'Mark as best answer' }));
    await waitFor(() => {
      expect(within(newAnswerCard).getByText('Best answer')).toBeInTheDocument();
    });
    const oldBestCard = screen.getByText(/أيوه بالظبط!/).closest('article')!;
    expect(within(oldBestCard).queryByText('Best answer')).not.toBeInTheDocument();
  });

  it('renders /app/community/new expanded by default and redirects to the created thread', async () => {
    const user = userEvent.setup();
    renderCommunityRoute('/app/community/new');

    const titleInput = await screen.findByLabelText('Question title');
    const detailsInput = screen.getByLabelText('Details & what you tried');

    await user.type(titleInput, 'How does HTTPS protect my login password?');
    await user.type(detailsInput, 'Does TLS encrypt the whole request body before sending?');
    await user.click(screen.getByRole('button', { name: 'Post question' }));

    expect(
      await screen.findByRole('heading', { name: 'How does HTTPS protect my login password?' }),
    ).toBeInTheDocument();
  });

  it('allows post author to edit and delete their post, and non-author to report a post', async () => {
    const user = userEvent.setup();
    // Create a fresh post owned by Youssef so we don't delete seed post-1
    const { unmount } = renderCommunityRoute('/app/community/new');
    await user.type(await screen.findByLabelText('Question title'), 'Temporary question to edit');
    await user.type(
      screen.getByLabelText('Details & what you tried'),
      'Testing edit and delete flow safely.',
    );
    await user.click(screen.getByRole('button', { name: 'Post question' }));

    expect(
      await screen.findByRole('heading', { name: 'Temporary question to edit' }),
    ).toBeInTheDocument();

    // Edit post
    await user.click(screen.getByRole('button', { name: /^edit$/i }));
    const editDialog = await screen.findByRole('dialog');
    const editTitleInput = within(editDialog).getByLabelText(/Question title/i);
    await user.clear(editTitleInput);
    await user.type(editTitleInput, 'Updated question title');
    await user.click(within(editDialog).getByRole('button', { name: 'Save changes' }));
    expect(
      await screen.findByRole('heading', { name: 'Updated question title' }),
    ).toBeInTheDocument();

    // Delete post
    await user.click(screen.getByRole('button', { name: /delete post/i }));
    const delDialog = await screen.findByRole('dialog');
    await user.click(within(delDialog).getByRole('button', { name: /delete post/i }));
    expect(await screen.findByRole('heading', { name: 'Student Community' })).toBeInTheDocument();
    unmount();

    // Non-author (post-2 is owned by Salma) sees Report instead of Edit/Delete
    renderCommunityRoute('/app/community/post-2');
    await screen.findByText(/HAVING بدل WHERE/i);
    expect(screen.queryByRole('button', { name: /^edit$/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^report$/i }));
    const repDialog = await screen.findByRole('dialog');
    await user.type(
      within(repDialog).getByLabelText(/report violation/i),
      'Duplicate question posted twice.',
    );
    await user.click(within(repDialog).getByRole('button', { name: /submit report/i }));
    expect(await screen.findByText('Reported')).toBeInTheDocument();
  });
});
