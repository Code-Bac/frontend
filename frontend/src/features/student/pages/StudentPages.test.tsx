import { useEffect } from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, Link, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AppProviders } from '../../../app/providers/AppProviders';
import { useAuth } from '../../../app/providers/AuthProvider';
import { StudentShell } from '../../../components/layout/StudentShell';
import { MarkdownContent } from '../../../components/ui/MarkdownContent';
import i18n from '../../../i18n';
import { server } from '../../../mocks/server';
import { studentApi } from '../api/studentApi';
import { GlobalSearchOverlay } from '../components/GlobalSearchOverlay';
import { AchievementsPage } from './AchievementsPage';
import { CommunityListPage, CommunityPostDetailPage } from './CommunityPages';
import { CurriculumPage } from './CurriculumPage';
import { DashboardPage } from './DashboardPage';
import { ExercisePage } from './ExercisePage';
import { LeaderboardPage } from './LeaderboardPage';
import { LessonPage } from './LessonPage';
import { MockExamLivePage, MockExamStartPage } from './MockExamsPages';
import { ProfilePage } from './ProfilePage';
import { ProgressPage } from './ProgressPage';
import { QuestionBankPage } from './QuestionBankPage';
import { MockExamResultPage, QuizResultPage } from './AssessmentResultView';
import { QuizTakingPage } from './QuizTakingPage';

function DevSessionGate({
  preset,
  children,
}: {
  preset: 'student' | 'student-sec2' | 'student-first';
  children: React.ReactNode;
}) {
  const { user, switchDevRole, isAuthenticated, isBootstrapping } = useAuth();
  const expectedEmail =
    preset === 'student'
      ? 'youssef@codebac.eg'
      : preset === 'student-sec2'
        ? 'ziad@codebac.eg'
        : 'salma@codebac.eg';

  useEffect(() => {
    if (!isBootstrapping && user?.email !== expectedEmail) {
      void switchDevRole(preset);
    }
  }, [expectedEmail, isBootstrapping, preset, switchDevRole, user?.email]);

  if (isBootstrapping || !isAuthenticated || user?.email !== expectedEmail) {
    return null;
  }
  return <>{children}</>;
}

function renderStudentRoute(
  initialEntry: string,
  preset: 'student' | 'student-sec2' | 'student-first' = 'student',
) {
  const router = createMemoryRouter(
    [
      {
        path: '/app/curriculum',
        element: (
          <DevSessionGate preset={preset}>
            <CurriculumPage />
          </DevSessionGate>
        ),
      },
      {
        path: '/app/dashboard',
        element: (
          <DevSessionGate preset={preset}>
            <DashboardPage />
          </DevSessionGate>
        ),
      },
      {
        path: '/app/lessons/:lessonId',
        element: (
          <DevSessionGate preset={preset}>
            <LessonPage />
          </DevSessionGate>
        ),
      },
      {
        path: '/app/exercises/:exerciseId',
        element: (
          <DevSessionGate preset={preset}>
            <ExercisePage />
          </DevSessionGate>
        ),
      },
      {
        path: '/app/quizzes/:quizId',
        element: (
          <DevSessionGate preset={preset}>
            <QuizTakingPage />
          </DevSessionGate>
        ),
      },
      {
        path: '/app/quizzes/:quizId/attempts/:attemptId',
        element: (
          <DevSessionGate preset={preset}>
            <QuizResultPage />
          </DevSessionGate>
        ),
      },
      {
        path: '/app/achievements',
        element: (
          <DevSessionGate preset={preset}>
            <AchievementsPage />
          </DevSessionGate>
        ),
      },
      {
        path: '/app/leaderboard',
        element: (
          <DevSessionGate preset={preset}>
            <LeaderboardPage />
          </DevSessionGate>
        ),
      },
      {
        path: '/app/community',
        element: (
          <DevSessionGate preset={preset}>
            <CommunityListPage />
          </DevSessionGate>
        ),
      },
      {
        path: '/app/community/:postId',
        element: (
          <DevSessionGate preset={preset}>
            <CommunityPostDetailPage />
          </DevSessionGate>
        ),
      },
      {
        path: '/app/question-bank',
        element: (
          <DevSessionGate preset={preset}>
            <QuestionBankPage />
          </DevSessionGate>
        ),
      },
      {
        path: '/app/mock-exams/:examId',
        element: (
          <DevSessionGate preset={preset}>
            <MockExamStartPage />
          </DevSessionGate>
        ),
      },
      {
        path: '/app/mock-exams/:examId/live',
        element: (
          <DevSessionGate preset={preset}>
            <div>
              <Link to="/app/dashboard">Leave exam</Link>
              <MockExamLivePage />
            </div>
          </DevSessionGate>
        ),
      },
      {
        path: '/app/mock-exams/:examId/attempts/:attemptId',
        element: (
          <DevSessionGate preset={preset}>
            <MockExamResultPage />
          </DevSessionGate>
        ),
      },
      {
        path: '/app/profile',
        element: (
          <DevSessionGate preset={preset}>
            <ProfilePage />
          </DevSessionGate>
        ),
      },
      {
        path: '/app/progress',
        element: (
          <DevSessionGate preset={preset}>
            <ProgressPage />
          </DevSessionGate>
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

describe('Phase 2 Student Pages & Business Rules (S1-S16)', () => {
  afterEach(async () => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    if (i18n.language !== 'en') {
      await i18n.changeLanguage('en');
    }
  });

  it('S2 Dashboard shows Start your first lesson empty state for new student vs progress for returning', async () => {
    const { unmount } = renderStudentRoute('/app/dashboard', 'student-first');
    expect(
      await screen.findByRole('button', { name: /start your first lesson/i }),
    ).toBeInTheDocument();
    unmount();

    renderStudentRoute('/app/dashboard', 'student');
    expect(await screen.findByText(/continue where you left off/i)).toBeInTheDocument();
  });

  it('Rule 9.1 Lesson completion: manual allowed when no exercises, disabled when exercises exist', async () => {
    const user = userEvent.setup();
    const { unmount } = renderStudentRoute('/app/lessons/l-func-scope', 'student');

    const markBtn = await screen.findByRole('button', { name: /mark as complete/i });
    expect(markBtn).toBeEnabled();
    await user.click(markBtn);
    expect((await screen.findAllByText(/lesson completed \(\+10 pts\)/i)).length).toBeGreaterThan(
      0,
    );
    unmount();

    // Lesson with incomplete exercise disables Mark Complete & keeps Quiz locked
    renderStudentRoute('/app/lessons/l-loops-nested', 'student');
    const disabledBtn = await screen.findByRole('button', { name: /mark as complete/i });
    expect(disabledBtn).toBeDisabled();
    expect(screen.getByText(/locked until this lesson is completed/i)).toBeInTheDocument();
  });

  it('Rule 9.3 & 9.4 Hints lock sequentially and 5 failed attempts unlock solution & complete lesson', async () => {
    const user = userEvent.setup();
    renderStudentRoute('/app/exercises/ex-factorial', 'student');

    const hint1Btn = await screen.findByRole('button', { name: /use hint 1/i });
    const hint2Btn = screen.getByRole('button', { name: /use hint 2/i });
    expect(hint1Btn).toBeEnabled();
    expect(hint2Btn).toBeDisabled();

    await user.click(hint1Btn);
    expect(await screen.findByText(/hints used 1 of 2/i)).toBeInTheDocument();
    await waitFor(() => expect(hint2Btn).toBeEnabled());

    const submitBtn = screen.getByRole('button', { name: /^submit$/i });
    // Starter already has 1 seeded attempt (1 of 5); submit 4 more failing attempts to reach 5 of 5
    for (let i = 0; i < 4; i += 1) {
      await waitFor(() => expect(submitBtn).toBeEnabled());
      await user.click(submitBtn);
      await screen.findByText(new RegExp(`Submission ${i + 2} of 5`));
    }

    expect(await screen.findByText(/all 5 submissions used/i)).toBeInTheDocument();
    expect(submitBtn).toBeDisabled();
    expect(
      screen.getByRole('button', { name: /show unlocked full solution/i }),
    ).toBeInTheDocument();
  });

  it('Rule 9.2 Quiz start, answer selection, submit confirm, and result view', async () => {
    const user = userEvent.setup();
    renderStudentRoute('/app/quizzes/quiz-1', 'student');

    const startBtn = await screen.findByRole('button', { name: /start attempt/i });
    await user.click(startBtn);

    expect(await screen.findByText(/question 1 of 3/i)).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: /float \(5\.0\)/i }));
    await user.click(screen.getByRole('button', { name: /^submit quiz$/i }));

    expect(await screen.findByText(/submit quiz now/i)).toBeInTheDocument();
    const confirmBtns = screen.getAllByRole('button', { name: /submit quiz/i });
    await user.click(confirmBtns[confirmBtns.length - 1]!);

    expect(await screen.findByText(/question breakdown/i)).toBeInTheDocument();
  });

  it('Rule 9.6 & 9.8 Achievements shows 4 badge thresholds and Leaderboard shows opt-in toggle when opted out', async () => {
    const user = userEvent.setup();
    const { unmount } = renderStudentRoute('/app/achievements', 'student');
    expect(await screen.findByText('Bronze Coder')).toBeInTheDocument();
    expect(screen.getByText('Silver Solver')).toBeInTheDocument();
    expect(screen.getByText('Gold Architect')).toBeInTheDocument();
    expect(screen.getByText('Platinum Baccalaureate')).toBeInTheDocument();
    unmount();

    // First-login student defaults to leaderboardOptIn = false
    renderStudentRoute('/app/leaderboard', 'student-first');
    expect(
      await screen.findByText(/not participating in the leaderboard yet/i),
    ).toBeInTheDocument();
    const optSwitch = screen.getByRole('switch', { name: /participate in leaderboard/i });
    await user.click(optSwitch);
    expect(await screen.findByText(/your current position/i)).toBeInTheDocument();
  });

  it('Community allows only post author to mark best answer and keeps single best answer', async () => {
    const user = userEvent.setup();
    const { unmount } = renderStudentRoute('/app/community/post-1', 'student');

    const markBestBtn = await screen.findByRole('button', { name: /mark as best answer/i });
    await user.click(markBestBtn);
    await waitFor(() => {
      expect(screen.getAllByText(/best answer/i).length).toBeGreaterThan(0);
    });
    unmount();

    // Post authored by another student hides mark-best button
    renderStudentRoute('/app/community/post-2', 'student');
    await screen.findByText(/HAVING بدل WHERE/i);
    expect(screen.queryByRole('button', { name: /mark as best answer/i })).not.toBeInTheDocument();
  });

  it('S10 Question Bank self-checks answers cleanly', async () => {
    const user = userEvent.setup();
    renderStudentRoute('/app/question-bank', 'student');

    const optionBtn = await screen.findByRole('button', { name: 'float (5.0)' });
    await user.click(optionBtn);
    const checkButtons = screen.getAllByRole('button', { name: /check answer/i });
    await user.click(checkButtons[0]!);
    expect(await screen.findByText(/^correct$/i)).toBeInTheDocument();
  });

  it('S15 Search groups lessons, glossary, and exercises', async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <DevSessionGate preset="student">
              <GlobalSearchOverlay open onClose={() => undefined} />
            </DevSessionGate>
          ),
        },
      ],
      { initialEntries: ['/'] },
    );
    render(
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>,
    );
    const searchInput = await screen.findByPlaceholderText(/search lessons, glossary/i);
    await user.type(searchInput, 'loop');
    expect(
      (await screen.findAllByText(/tracing loops & factorial iteration/i)).length,
    ).toBeGreaterThan(0);

    const searchPayload = await studentApi.globalSearch('loop');
    expect(searchPayload.lessons.length).toBeGreaterThan(0);
    expect(searchPayload.glossary.length).toBeGreaterThan(0);
    expect(searchPayload.exercises.length).toBeGreaterThan(0);
  });

  it('S15 Global Search supports ArrowDown/Enter navigation to glossary lesson and renders ErrorState on API failure', async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <DevSessionGate preset="student-sec2">
              <GlobalSearchOverlay open onClose={() => undefined} />
            </DevSessionGate>
          ),
        },
        {
          path: '/app/lessons/:lessonId',
          element: (
            <DevSessionGate preset="student-sec2">
              <LessonPage />
            </DevSessionGate>
          ),
        },
      ],
      { initialEntries: ['/'] },
    );
    const { unmount } = render(
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>,
    );

    const input = await screen.findByPlaceholderText(/search lessons, glossary/i);
    await user.type(input, 'الربط الداخلي');

    await screen.findByText(/INNER JOIN — الربط الداخلي/i);
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    fireEvent.keyDown(window, { key: 'Enter' });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/app/lessons/l-sql-joins');
    });
    unmount();

    server.use(
      http.get('*/api/v1/search', () =>
        HttpResponse.json({ code: 'INTERNAL_ERROR', detail: 'Search failed.' }, { status: 500 }),
      ),
    );
    const errRouter = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <DevSessionGate preset="student">
              <GlobalSearchOverlay open onClose={() => undefined} />
            </DevSessionGate>
          ),
        },
      ],
      { initialEntries: ['/'] },
    );
    render(
      <AppProviders>
        <RouterProvider router={errRouter} />
      </AppProviders>,
    );
    const errInput = await screen.findByPlaceholderText(/search lessons, glossary/i);
    await user.type(errInput, 'python');
    expect(await screen.findByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('S4 Lesson renders SVG diagrams, opens Summary drawer, keeps inline code non-interactive, and preserves AI Tutor input on 429', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <MarkdownContent
        content={'In Python, `Variable` inside inline code differs from a Variable in prose.'}
        glossaryTerms={[
          {
            id: 'gl-var',
            termEn: 'Variable',
            termAr: 'المتغير',
            definitionEn: 'Named memory slot.',
            definitionAr: 'مساحة مسماة.',
          },
        ]}
      />,
    );
    const glossaryButtons = screen.getAllByRole('button', { name: /variable/i });
    expect(glossaryButtons).toHaveLength(1);
    expect(screen.getByText('Variable', { selector: 'code' })).toBeInTheDocument();
    unmount();

    renderStudentRoute('/app/lessons/l-loops-nested', 'student');

    expect(await screen.findByRole('img', { name: /trace table/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /summarize lesson/i }));
    expect(await screen.findByText(/key takeaways/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /close/i }));

    await user.click(screen.getByRole('button', { name: /ask the ai tutor/i }));
    const tutorInput = await screen.findByPlaceholderText(/ask a question about this lesson/i);
    await user.type(tutorInput, 'Explain __rate_limit__ nested loop');
    await user.click(screen.getByRole('button', { name: /^send$/i }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(tutorInput).toHaveValue('Explain __rate_limit__ nested loop');
  });

  it('S5 Exercise scopes drafts, polls AI Review pending->completed, resets starter code, and warns on post-solve failure', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'codebac.exerciseDraft.11111111-1111-4111-8111-111111111111.ex-factorial',
      '# __AI_PENDING__\ndef factorial(n):\n    res = 1\n    for i in range(1, n + 1):\n        res *= i\n    return res',
    );
    renderStudentRoute('/app/exercises/ex-factorial', 'student');

    const submitBtn = await screen.findByRole('button', { name: /^submit$/i });
    await user.click(submitBtn);

    expect(await screen.findByRole('heading', { name: /solved! great job/i })).toBeInTheDocument();
    await waitFor(
      () => {
        expect(screen.getByText(/what went well/i)).toBeInTheDocument();
      },
      { timeout: 5000 },
    );

    // Reset to buggy starter code and submit again -> should show Needs fixing banner while exercise stays Solved
    await user.click(screen.getByRole('button', { name: /^reset$/i }));
    const resetConfirmBtns = await screen.findAllByRole('button', { name: /^reset$/i });
    await user.click(resetConfirmBtns[resetConfirmBtns.length - 1]!);

    await user.click(screen.getByRole('button', { name: /^submit$/i }));
    expect(await screen.findByText(/needs fixing/i)).toBeInTheDocument();
  });

  it('S9 Mock Exam supports flag-for-review, leave warning blocker, and expiresAt auto-submit', async () => {
    const user = userEvent.setup();
    const soonIso = new Date(Date.now() + 1800).toISOString();
    server.use(
      http.post('*/api/v1/mock-exams/mock-midterm/attempts', () =>
        HttpResponse.json(
          {
            attemptId: 'att-timed-test',
            assessmentId: 'mock-midterm',
            kind: 'mockExam',
            title: 'Baccalaureate Mock Midterm',
            attemptNo: 1,
            durationMinutes: 1,
            startedAt: new Date().toISOString(),
            expiresAt: soonIso,
            questions: [
              {
                id: 'q-var-1',
                questionText: 'What is type(5.0)?',
                questionType: 'MultipleChoice',
                topicTitle: 'Variables',
                options: [
                  { id: 'o1', optionText: 'int' },
                  { id: 'o2', optionText: 'float' },
                ],
              },
            ],
            savedAnswers: {},
          },
          { status: 201 },
        ),
      ),
      http.post('*/api/v1/mock-exams/mock-midterm/attempts/att-timed-test/submit', () =>
        HttpResponse.json(
          {
            attemptId: 'att-timed-test',
            assessmentId: 'mock-midterm',
            kind: 'mockExam',
            title: 'Baccalaureate Mock Midterm',
            attemptNo: 1,
            attemptsRemaining: 2,
            score: 1,
            maxScore: 1,
            countedScore: 1,
            scorePolicy: 'Highest',
            pointsAwarded: 5,
            totalPoints: 245,
            newBadge: null,
            questions: [],
            weakTopics: [],
            recommendations: [],
            recommendationsStatus: 'ok',
          },
          { status: 200 },
        ),
      ),
      http.get('*/api/v1/mock-exams/mock-midterm/attempts/att-timed-test', () =>
        HttpResponse.json(
          {
            attemptId: 'att-timed-test',
            assessmentId: 'mock-midterm',
            kind: 'mockExam',
            title: 'Baccalaureate Mock Midterm',
            attemptNo: 1,
            attemptsRemaining: 2,
            score: 1,
            maxScore: 1,
            countedScore: 1,
            scorePolicy: 'Highest',
            pointsAwarded: 5,
            totalPoints: 245,
            newBadge: null,
            questions: [],
            weakTopics: [],
            recommendations: [],
            recommendationsStatus: 'ok',
          },
          { status: 200 },
        ),
      ),
    );

    renderStudentRoute('/app/mock-exams/mock-midterm/live', 'student');

    const flagBtn = await screen.findByRole('button', { name: /flag for review/i });
    await user.click(flagBtn);
    expect(await screen.findByRole('button', { name: /^flagged$/i })).toBeInTheDocument();

    // Leaving during active timed exam triggers ConfirmModal blocker
    await user.click(screen.getByRole('link', { name: /leave exam/i }));
    expect(await screen.findByText(/active attempt with unsaved progress/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /keep answering/i }));

    // Waiting past expiresAt triggers automatic submit and navigates to result
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 2100));
    });
    expect(await screen.findByText(/question breakdown/i)).toBeInTheDocument();
  });

  it('S14 Community modal & S16 Arabic RTL validation show localized errors and Western numerals', async () => {
    const user = userEvent.setup();
    await i18n.changeLanguage('ar');
    renderStudentRoute('/app/community', 'student');

    const askBtn = await screen.findByRole('button', { name: /اسأل سؤال/i });
    await user.click(askBtn);

    const publishBtn = await screen.findByRole('button', { name: /انشر السؤال/i });
    await user.click(publishBtn);

    expect(await screen.findByText(/اكتب عنوان واضح للسؤال/i)).toBeInTheDocument();
    expect(screen.getByText(/اشرح تفاصيل سؤالك/i)).toBeInTheDocument();
    expect(screen.queryByText(/Too small:/i)).not.toBeInTheDocument();
  });

  it('S2 Style 2 Focus Bento supports Curriculum Journey filtering, mini leaderboard opt-in, and 3D term flip', async () => {
    const user = userEvent.setup();
    renderStudentRoute('/app/dashboard', 'student');

    // Zone B: Curriculum Journey filter & lesson selection
    expect(await screen.findByText(/curriculum journey/i)).toBeInTheDocument();
    const completedFilterBtn = await screen.findByRole('button', { name: /^completed$/i });
    await user.click(completedFilterBtn);
    expect(screen.getByRole('button', { name: /open lesson/i })).toBeInTheDocument();

    // Zone C Col 2: #2 - #1 - #3 Podium + Weekly / All-time toggle + opt-in Switch
    expect(await screen.findByText('#1')).toBeInTheDocument();
    expect(screen.getByText('#2')).toBeInTheDocument();
    expect(screen.getByText('#3')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /all-time/i }));
    const optInSwitch = screen.getByRole('switch', { name: /appear on board/i });
    const initialChecked = optInSwitch.getAttribute('aria-checked') === 'true';
    await user.click(optInSwitch);
    await waitFor(() =>
      expect(optInSwitch.getAttribute('aria-checked')).toBe(String(!initialChecked)),
    );

    // Zone C Col 3: 3D Flip Term Card toggle & stepping resets flip state
    const flipCardBtn = await screen.findByRole('button', { name: /tap card to flip/i });
    expect(flipCardBtn).toHaveAttribute('aria-pressed', 'false');
    await user.click(flipCardBtn);
    expect(flipCardBtn).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: /^next$/i }));
    expect(flipCardBtn).toHaveAttribute('aria-pressed', 'false');
  });

  it('CurriculumPage honors ?subject= query param and StudentShell toggles Practice group', async () => {
    const user = userEvent.setup();
    const { unmount } = renderStudentRoute('/app/curriculum?subject=sub-sec2-p2', 'student-sec2');
    const sec2Tab = await screen.findByRole('tab', { name: /secondary 2 part 2/i });
    expect(sec2Tab).toHaveAttribute('aria-selected', 'true');
    unmount();

    const router = createMemoryRouter(
      [
        {
          path: '/app',
          element: (
            <DevSessionGate preset="student">
              <StudentShell />
            </DevSessionGate>
          ),
          children: [
            { path: 'dashboard', element: <div>Shell outlet</div> },
            { path: 'quizzes', element: <div>Quizzes outlet</div> },
          ],
        },
      ],
      { initialEntries: ['/app/dashboard'] },
    );
    render(
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>,
    );

    const primaryNav = await screen.findByRole('navigation', {
      name: /student primary navigation/i,
    });
    const practiceBtn = within(primaryNav).getByRole('button', { name: /practice/i });
    expect(practiceBtn).toHaveAttribute('aria-expanded', 'false');
    await user.click(practiceBtn);
    expect(practiceBtn).toHaveAttribute('aria-expanded', 'true');
    expect(within(primaryNav).getByRole('link', { name: /question bank/i })).toBeInTheDocument();

    // Collapse Practice group before hiding sidebar
    await user.click(practiceBtn);
    expect(practiceBtn).toHaveAttribute('aria-expanded', 'false');

    // Hide sidebar -> collapses to <CB> icon rail, hides pulse card & logout, preserves nav links
    const hideBtn = screen.getByRole('button', { name: /hide sidebar/i });
    expect(hideBtn).toHaveAttribute('aria-controls', 'student-sidebar');
    expect(hideBtn).toHaveAttribute('aria-expanded', 'true');
    await user.click(hideBtn);

    const showBtn = screen.getByRole('button', { name: /show sidebar/i });
    expect(showBtn).toHaveAttribute('aria-expanded', 'false');
    expect(window.localStorage.getItem('codebac.sidebarCollapsed')).toBe('true');
    expect(screen.queryByText(/gamification pulse/i)).not.toBeInTheDocument();
    expect(within(primaryNav).getByRole('link', { name: /dashboard/i })).toBeInTheDocument();

    // Re-expand directly via Show sidebar button
    await user.click(showBtn);
    expect(screen.getByRole('button', { name: /hide sidebar/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByText(/gamification pulse/i)).toBeInTheDocument();

    // Hide again, then click Practice from collapsed closed state -> expands sidebar & Practice sub-links
    await user.click(screen.getByRole('button', { name: /hide sidebar/i }));
    await user.click(within(primaryNav).getByRole('button', { name: /practice/i }));
    expect(screen.getByRole('button', { name: /hide sidebar/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(within(primaryNav).getByRole('button', { name: /practice/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(within(primaryNav).getByRole('link', { name: /quizzes/i })).toBeInTheDocument();
    expect(window.localStorage.getItem('codebac.sidebarCollapsed')).toBe('false');
  });

  it('StudentShell hydrates collapsed state from localStorage on mount', async () => {
    window.localStorage.setItem('codebac.sidebarCollapsed', 'true');
    const router = createMemoryRouter(
      [
        {
          path: '/app',
          element: (
            <DevSessionGate preset="student">
              <StudentShell />
            </DevSessionGate>
          ),
          children: [{ path: 'dashboard', element: <div>Shell outlet</div> }],
        },
      ],
      { initialEntries: ['/app/dashboard'] },
    );
    render(
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>,
    );

    const showBtn = await screen.findByRole('button', { name: /show sidebar/i });
    expect(showBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(/gamification pulse/i)).not.toBeInTheDocument();
  });

  it('Phase 2 upgrades: Lesson bookmark/notes + Socratic tutor mode, Profile school/avatar editing, and Quiz previous attempts', async () => {
    const user = userEvent.setup();

    // 1. Lesson bookmark, personal notes, and Socratic tutor mode
    const { unmount: unmountLesson } = renderStudentRoute('/app/lessons/l-py-vars', 'student');
    const bookmarkBtn = await screen.findByRole('button', { name: /bookmark lesson/i });
    await user.click(bookmarkBtn);
    expect(screen.getByRole('button', { name: /bookmarked/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    const notesInput = screen.getByLabelText(/personal study notes/i);
    await user.type(notesInput, 'Remember f-strings syntax!');
    expect(
      window.localStorage.getItem(
        'codebac.lessonNotes.11111111-1111-4111-8111-111111111111.l-py-vars',
      ),
    ).toBe('Remember f-strings syntax!');

    await user.click(screen.getByRole('button', { name: /ask the ai tutor/i }));
    await user.click(await screen.findByRole('button', { name: /guide me step-by-step/i }));
    expect(await screen.findByText(/let's solve this step by step/i)).toBeInTheDocument();
    unmountLesson();

    // 2. Quiz detail displays Previous Attempts list
    const { unmount: unmountQuiz } = renderStudentRoute('/app/quizzes/quiz-1', 'student');
    expect(await screen.findByText(/previous attempts/i)).toBeInTheDocument();
    expect(screen.getByText(/attempt #1/i)).toBeInTheDocument();
    unmountQuiz();

    // 3. Profile updates school and academic grade
    renderStudentRoute('/app/profile', 'student');
    const schoolInput = await screen.findByLabelText(/school name/i);
    await user.clear(schoolInput);
    await user.type(schoolInput, 'Cairo STEM School');
    await user.selectOptions(screen.getByLabelText(/grade level/i), 'Second Baccalaureate');
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    expect(await screen.findByText(/profile settings saved/i)).toBeInTheDocument();
  });
});
