import { useEffect } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AppProviders } from '../../../app/providers/AppProviders';
import { useAuth, type DevPresetRole } from '../../../app/providers/AuthProvider';
import i18n from '../../../i18n';
import { studentApi } from '../api/studentApi';
import { GlobalSearchOverlay } from '../components/GlobalSearchOverlay';
import { MockExamResultPage, QuizResultPage } from './AssessmentResultView';
import { CommunityListPage } from './CommunityPages';
import { CurriculumPage } from './CurriculumPage';
import { DashboardPage } from './DashboardPage';
import { ExercisePage } from './ExercisePage';
import { GlossaryPage } from './GlossaryPage';
import { LessonPage } from './LessonPage';
import { MockExamLivePage, MockExamsListPage, MockExamStartPage } from './MockExamsPages';
import { ProfilePage } from './ProfilePage';
import { ProgressPage } from './ProgressPage';
import { QuestionBankPage } from './QuestionBankPage';
import { QuizzesPage } from './QuizzesPage';
import { QuizTakingPage } from './QuizTakingPage';
import { WelcomePage } from './WelcomePage';

const PRESET_EMAIL: Record<Exclude<DevPresetRole, 'guest'>, string> = {
  student: 'youssef@codebac.eg',
  'student-sec2': 'ziad@codebac.eg',
  'student-first': 'salma@codebac.eg',
  admin: 'admin@codebac.eg',
  parent: 'parent@codebac.eg',
  reviewer: 'reviewer@codebac.eg',
};

function RoleGate({
  preset,
  children,
}: {
  preset: 'student' | 'student-sec2' | 'student-first';
  children: React.ReactNode;
}) {
  const { user, switchDevRole, isAuthenticated, isBootstrapping } = useAuth();
  const expectedEmail = PRESET_EMAIL[preset];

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

function renderApp(initialEntry: string, preset: 'student' | 'student-sec2' | 'student-first') {
  const router = createMemoryRouter(
    [
      {
        path: '/app/welcome',
        element: (
          <RoleGate preset={preset}>
            <WelcomePage />
          </RoleGate>
        ),
      },
      {
        path: '/app/dashboard',
        element: (
          <RoleGate preset={preset}>
            <DashboardPage />
          </RoleGate>
        ),
      },
      {
        path: '/app/curriculum',
        element: (
          <RoleGate preset={preset}>
            <CurriculumPage />
          </RoleGate>
        ),
      },
      {
        path: '/app/lessons/:lessonId',
        element: (
          <RoleGate preset={preset}>
            <LessonPage />
          </RoleGate>
        ),
      },
      {
        path: '/app/exercises/:exerciseId',
        element: (
          <RoleGate preset={preset}>
            <ExercisePage />
          </RoleGate>
        ),
      },
      {
        path: '/app/quizzes',
        element: (
          <RoleGate preset={preset}>
            <QuizzesPage />
          </RoleGate>
        ),
      },
      {
        path: '/app/quizzes/:quizId',
        element: (
          <RoleGate preset={preset}>
            <QuizTakingPage />
          </RoleGate>
        ),
      },
      {
        path: '/app/quizzes/:quizId/attempts/:attemptId',
        element: (
          <RoleGate preset={preset}>
            <QuizResultPage />
          </RoleGate>
        ),
      },
      {
        path: '/app/mock-exams',
        element: (
          <RoleGate preset={preset}>
            <MockExamsListPage />
          </RoleGate>
        ),
      },
      {
        path: '/app/mock-exams/:examId',
        element: (
          <RoleGate preset={preset}>
            <MockExamStartPage />
          </RoleGate>
        ),
      },
      {
        path: '/app/mock-exams/:examId/live',
        element: (
          <RoleGate preset={preset}>
            <MockExamLivePage />
          </RoleGate>
        ),
      },
      {
        path: '/app/mock-exams/:examId/attempts/:attemptId',
        element: (
          <RoleGate preset={preset}>
            <MockExamResultPage />
          </RoleGate>
        ),
      },
      {
        path: '/app/question-bank',
        element: (
          <RoleGate preset={preset}>
            <QuestionBankPage />
          </RoleGate>
        ),
      },
      {
        path: '/app/glossary',
        element: (
          <RoleGate preset={preset}>
            <GlossaryPage />
          </RoleGate>
        ),
      },
      {
        path: '/app/progress',
        element: (
          <RoleGate preset={preset}>
            <ProgressPage />
          </RoleGate>
        ),
      },
      {
        path: '/app/community',
        element: (
          <RoleGate preset={preset}>
            <CommunityListPage />
          </RoleGate>
        ),
      },
      {
        path: '/app/profile',
        element: (
          <RoleGate preset={preset}>
            <ProfilePage />
          </RoleGate>
        ),
      },
      {
        path: '/app/search-preview',
        element: (
          <RoleGate preset={preset}>
            <GlobalSearchOverlay open onClose={() => undefined} />
          </RoleGate>
        ),
      },
    ],
    { initialEntries: [initialEntry] },
  );

  const view = render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return { ...view, router };
}

describe('Strict per-grade student content isolation', () => {
  afterEach(async () => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    if (i18n.language !== 'en') {
      await i18n.changeLanguage('en');
    }
  });

  it('scopes First Baccalaureate student strictly to Secondary 1 across all learning sections while keeping Community shared', async () => {
    const user = userEvent.setup();

    // 1. Dashboard: shows Secondary 1 only, zero Secondary 2 content
    const { unmount: unmountDash } = renderApp('/app/dashboard', 'student');
    expect(await screen.findByText(/curriculum journey/i)).toBeInTheDocument();
    expect(await screen.findAllByText(/^secondary 1$/i)).not.toHaveLength(0);
    expect(screen.queryByText(/secondary 2/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/sql queries/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/binary search/i)).not.toBeInTheDocument();
    unmountDash();

    // 2. Curriculum Map (even with ?subject=sub-sec2-p1): only Secondary 1 tab & grade-specific subtitle
    const { unmount: unmountCurr } = renderApp('/app/curriculum?subject=sub-sec2-p1', 'student');
    expect(await screen.findByRole('tab', { name: /secondary 1/i })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.queryByRole('tab', { name: /secondary 2/i })).not.toBeInTheDocument();
    expect(screen.getByText(/explore secondary 1 baccalaureate cs units/i)).toBeInTheDocument();
    unmountCurr();

    // 3. Quizzes: hides Sec 2 SQL quiz
    const { unmount: unmountQuizzes } = renderApp('/app/quizzes', 'student');
    expect(await screen.findByText(/unit 1 checkup/i)).toBeInTheDocument();
    expect(screen.queryByText(/sql & relational joins quiz/i)).not.toBeInTheDocument();
    unmountQuizzes();

    // 4. Mock Exams: shows Mock #1 (Sec 1) and hides Mock #2 (Sec 2)
    const { unmount: unmountMocks } = renderApp('/app/mock-exams', 'student');
    expect(await screen.findByText(/timed mock #1/i)).toBeInTheDocument();
    expect(screen.queryByText(/timed mock #2/i)).not.toBeInTheDocument();
    unmountMocks();

    // 5. Question Bank: hides Sec 2 SQL/Binary questions and Unit 3/4 options
    const { unmount: unmountQb } = renderApp('/app/question-bank', 'student');
    expect(await screen.findByText(/10 \/ 2/i)).toBeInTheDocument();
    expect(screen.queryByText(/HAVING/i)).not.toBeInTheDocument();
    const unitSelect = screen.getByLabelText(/all units/i);
    expect(within(unitSelect).queryByText(/searching algorithms/i)).not.toBeInTheDocument();
    expect(within(unitSelect).queryByText(/relational databases/i)).not.toBeInTheDocument();
    unmountQb();

    // 6. Glossary: shows Variable, hides INNER JOIN & Binary Search
    const { unmount: unmountGlossary } = renderApp('/app/glossary', 'student');
    expect((await screen.findAllByText('Variable')).length).toBeGreaterThan(0);
    expect(screen.queryByText('INNER JOIN')).not.toBeInTheDocument();
    expect(screen.queryByText('Binary Search')).not.toBeInTheDocument();
    unmountGlossary();

    // 7. Global Search: searching "binary" or "SQL" returns zero results for 1st Secondary
    const { unmount: unmountSearch } = renderApp('/app/search-preview', 'student');
    const searchInput = await screen.findByPlaceholderText(/search lessons, glossary/i);
    await user.type(searchInput, 'SQL');
    expect(
      await screen.findByText(/no matching lessons, terms, or exercises/i),
    ).toBeInTheDocument();
    unmountSearch();

    // 8. Progress: counts only 1st Secondary lessons (2 of 4 lessons) and hides Unit 3/4
    const { unmount: unmountProg } = renderApp('/app/progress', 'student');
    expect(await screen.findByText(/2 of 4 lessons/i)).toBeInTheDocument();
    expect(screen.queryByText(/unit 3:/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/unit 4:/i)).not.toBeInTheDocument();
    unmountProg();

    // 9. Direct URLs to Sec 2 lesson / quiz / mock / live mock / exercise / result show GradeRestrictedState
    for (const restrictedPath of [
      '/app/lessons/l-sql-joins',
      '/app/quizzes/quiz-4',
      '/app/quizzes/quiz-4/attempts/att-any',
      '/app/mock-exams/mock-2',
      '/app/mock-exams/mock-2/live',
      '/app/mock-exams/mock-2/attempts/att-any',
      '/app/exercises/ex-binary',
    ]) {
      const { unmount } = renderApp(restrictedPath, 'student');
      expect(await screen.findByText(/this content belongs to another grade/i)).toBeInTheDocument();
      unmount();
    }

    // 10. Community stays open across grades, while discovery rail lesson topics are scoped to 1st Secondary
    const { unmount: unmountComm } = renderApp('/app/community', 'student');
    expect(await screen.findByText(/HAVING بدل WHERE/i)).toBeInTheDocument();
    const discoveryRail = screen.getByLabelText(/community discovery/i);
    expect(within(discoveryRail).getByText(/variables, data types/i)).toBeInTheDocument();
    expect(within(discoveryRail).queryByText(/sql queries/i)).not.toBeInTheDocument();
    unmountComm();
  });

  it('scopes Second Baccalaureate student strictly to Secondary 2 and guards Secondary 1 routes', async () => {
    // Curriculum Map: only Secondary 2 Part 1 & Part 2 tabs
    const { unmount: unmountCurr } = renderApp('/app/curriculum', 'student-sec2');
    expect(await screen.findByRole('tab', { name: /secondary 2 part 1/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /secondary 2 part 2/i })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /secondary 1/i })).not.toBeInTheDocument();
    expect(screen.getByText(/explore secondary 2 baccalaureate cs units/i)).toBeInTheDocument();
    unmountCurr();

    // Quizzes: only SQL quiz (Unit 4), no Unit 1/2 quizzes
    const { unmount: unmountQuizzes } = renderApp('/app/quizzes', 'student-sec2');
    expect(await screen.findByText(/sql & relational joins quiz/i)).toBeInTheDocument();
    expect(screen.queryByText(/unit 1 checkup/i)).not.toBeInTheDocument();
    unmountQuizzes();

    // Mock Exams: only Mock #2, no Mock #1
    const { unmount: unmountMocks } = renderApp('/app/mock-exams', 'student-sec2');
    expect(await screen.findByText(/timed mock #2/i)).toBeInTheDocument();
    expect(screen.queryByText(/timed mock #1/i)).not.toBeInTheDocument();
    unmountMocks();

    // Direct URL to Sec 1 lesson is blocked
    const { unmount: unmountLesson } = renderApp('/app/lessons/l-py-vars', 'student-sec2');
    expect(await screen.findByText(/this content belongs to another grade/i)).toBeInTheDocument();
    unmountLesson();
  });

  it('persists grade selected in WelcomePage / ProfilePage and immediately switches visible subjects', async () => {
    const user = userEvent.setup();

    // Arabic ProfilePage displays localized Arabic grade labels and switches Youssef from First -> Second Baccalaureate
    await i18n.changeLanguage('ar');
    const { router, unmount } = renderApp('/app/profile', 'student');

    const gradeSelect = (await screen.findByLabelText(/الصف الدراسي/i)) as HTMLSelectElement;
    expect(within(gradeSelect).getByText('الصف الأول بكالوريا')).toBeInTheDocument();
    expect(within(gradeSelect).getByText('الصف الثاني بكالوريا')).toBeInTheDocument();
    // Onboarded student cannot clear grade back to empty
    expect(Array.from(gradeSelect.options).some((o) => o.value === '')).toBe(false);

    await user.selectOptions(gradeSelect, 'Second Baccalaureate');
    await user.click(screen.getByRole('button', { name: /حفظ التغييرات/i }));
    expect(await screen.findByText(/تم حفظ الإعدادات/i)).toBeInTheDocument();

    // Verify API subjects immediately reflect Second Baccalaureate
    await waitFor(async () => {
      const subjects = await studentApi.getSubjects();
      expect(subjects.map((s) => s.id)).toEqual(['sub-sec2-p1', 'sub-sec2-p2']);
    });

    // Navigate to Curriculum and confirm only Secondary 2 tabs render in Arabic
    await router.navigate('/app/curriculum');
    expect(
      await screen.findByRole('tab', { name: /الصف الثاني الثانوي — الجزء الأول/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /الصف الأول الثانوي/i })).not.toBeInTheDocument();
    unmount();
  });

  it('completing WelcomePage as First Baccalaureate immediately scopes Dashboard to Secondary 1 only', async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp('/app/welcome', 'student-first');

    // Step 1: Basics
    await user.click(await screen.findByRole('button', { name: /next/i }));

    // Step 2: Location
    const govSelect = (await screen.findByLabelText(/governorate/i)) as HTMLSelectElement;
    await user.selectOptions(govSelect, '1');
    const citySelect = screen.getByLabelText(/city/i) as HTMLSelectElement;
    const firstCityValue = Array.from(citySelect.options).find((o) => o.value)?.value ?? '';
    await user.selectOptions(citySelect, firstCityValue);
    await user.type(screen.getByLabelText(/school name/i), 'Nasr City Secondary');
    await user.click(screen.getByRole('button', { name: /next/i }));

    // Step 3: Grade = First Baccalaureate + General
    await user.selectOptions(await screen.findByLabelText(/grade/i), 'First Baccalaureate');
    await user.click(screen.getByRole('button', { name: /general/i }));
    await user.click(screen.getByRole('button', { name: /next/i }));

    // Step 4: Save & continue -> lands on /app/dashboard
    await user.click(await screen.findByRole('button', { name: /save and continue/i }));
    expect(await screen.findByText(/curriculum journey/i)).toBeInTheDocument();
    expect(await screen.findAllByText(/^secondary 1$/i)).not.toHaveLength(0);
    expect(screen.queryByText(/secondary 2/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/sql queries/i)).not.toBeInTheDocument();
    unmount();
  });
});
