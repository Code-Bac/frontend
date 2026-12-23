import { delay, http, HttpResponse } from 'msw';
import {
  extractFirstCodeSnippet,
  extractPlainExcerpt,
} from '../../features/student/community/communityUtils';
import { isStrongPassword } from '../../lib/validation/password';
import type {
  AiCodeReviewResponse,
  AiTutorMessage,
  AssessmentAttemptResult,
  AssessmentQuestionItem,
  BadgeDefinition,
  BadgeLevel,
  CommunityPostDetail,
  ExerciseDetail,
  ExerciseSubmissionResult,
  GamificationOverview,
  LeaderboardEntry,
  LessonDetail,
  LessonStatus,
  ProgressOverview,
  RecommendationItem,
  StartedAssessmentAttempt,
  UnitWithLessons,
  WeakTopicItem,
} from '../../features/student/types';
import {
  buildAssessmentDetail,
  buildAssessmentListItem,
  computeBadgeFromPoints,
  computeLessonStatusForStore,
  getCommunityPostsStore,
  getMockFailFlags,
  getOrCreateStudentStore,
  getScopedSeedCatalog,
  isLessonCompletedForStore,
  SEED_ASSESSMENTS,
  SEED_EXERCISES,
  SEED_GLOSSARY,
  SEED_LESSONS,
  SEED_QUESTIONS,
  SEED_SUBJECTS,
  SEED_UNITS,
  type SeedExercise,
  type StudentProgressStore,
} from '../data/studentData';
import {
  deleteMockAccount,
  getMockAccountFromRequest,
  getMockAccounts,
  updateMockAccount,
} from './auth';

let mockIdCounter = 0;

function nextMockId(prefix: string): string {
  mockIdCounter += 1;
  return `${prefix}-${Date.now()}-${mockIdCounter}`;
}

function problem(
  status: number,
  code: string,
  detail: string,
  extra?: { errors?: Record<string, string[]>; headers?: Record<string, string> },
) {
  return HttpResponse.json(
    {
      type: 'about:blank',
      title: code,
      status,
      code,
      detail,
      errors: extra?.errors,
      correlationId: nextMockId('mock'),
    },
    { status, headers: extra?.headers },
  );
}

function requireStudent(request: Request) {
  const account = getMockAccountFromRequest(request);
  if (!account) {
    return { error: problem(401, 'INVALID_CREDENTIALS', 'Authentication required.') } as const;
  }
  if (account.role !== 'Student') {
    return { error: problem(403, 'FORBIDDEN', 'Student access required.') } as const;
  }
  return { account } as const;
}

function awardPoints(
  accountId: string,
  store: StudentProgressStore,
  amount: number,
  reason: string,
): { totalPoints: number; newBadge: BadgeLevel | null } {
  let prevTotal = 0;
  let nextTotal = 0;
  updateMockAccount(accountId, (acc) => {
    prevTotal = acc.totalPoints ?? 0;
    nextTotal = prevTotal + amount;
    acc.totalPoints = nextTotal;
  });

  if (amount > 0) {
    store.pointsHistory.unshift({
      id: `pt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      reason,
      points: amount,
      createdAt: new Date().toISOString(),
    });
  }

  const prevBadge = computeBadgeFromPoints(prevTotal).currentBadge;
  const nextBadge = computeBadgeFromPoints(nextTotal).currentBadge;
  return {
    totalPoints: nextTotal,
    newBadge: nextBadge !== prevBadge ? nextBadge : null,
  };
}

function evaluateExerciseCode(
  exercise: SeedExercise,
  sourceCode: string,
): {
  passed: boolean;
  passedTests: number;
  flaggedLine: number | null;
  errorExplanation: string | null;
  outputs: string[];
} {
  const totalVisible = exercise.visibleTestCases.length;
  const totalAll = totalVisible + exercise.hiddenTestCount;
  const normalized = sourceCode.trim();

  if (!normalized || normalized.includes('TODO')) {
    return {
      passed: false,
      passedTests: 0,
      flaggedLine: exercise.buggyLine ?? 1,
      errorExplanation:
        exercise.buggyExplanation ||
        'Your solution is incomplete — replace the TODO or empty body.',
      outputs: exercise.visibleTestCases.map(() => '(no output)'),
    };
  }

  if (/SyntaxError|invalid\s+syntax|\(\s*$/.test(normalized)) {
    return {
      passed: false,
      passedTests: 0,
      flaggedLine: 1,
      errorExplanation: 'Syntax error detected near an unclosed parenthesis or colon.',
      outputs: exercise.visibleTestCases.map(() => 'SyntaxError'),
    };
  }

  if (exercise.id === 'ex-factorial') {
    const hasFix = /range\(\s*1\s*,\s*n\s*\+\s*1\s*\)/.test(normalized);
    if (hasFix && !/range\(\s*1\s*,\s*n\s*\)/.test(normalized)) {
      return {
        passed: true,
        passedTests: totalAll,
        flaggedLine: null,
        errorExplanation: null,
        outputs: exercise.visibleTestCases.map((tc) => tc.expectedOutput),
      };
    }
    return {
      passed: false,
      passedTests: 1,
      flaggedLine: exercise.buggyLine ?? 3,
      errorExplanation:
        exercise.buggyExplanation ||
        'Your loop stops one step early because `range(1, n)` excludes `n`.',
      outputs: ['1', '24'],
    };
  }

  if (exercise.buggyPattern && exercise.buggyPattern.test(normalized)) {
    return {
      passed: false,
      passedTests: Math.max(1, totalAll - 2),
      flaggedLine: exercise.buggyLine ?? 2,
      errorExplanation:
        exercise.buggyExplanation || 'Check boundary conditions on your comparison expression.',
      outputs: exercise.visibleTestCases.map((tc, i) =>
        i === 0 ? 'Incorrect output' : tc.expectedOutput,
      ),
    };
  }

  const hasKeywords = exercise.expectedKeywords.every((kw) => normalized.includes(kw));
  if (!hasKeywords) {
    return {
      passed: false,
      passedTests: 1,
      flaggedLine: 2,
      errorExplanation:
        exercise.buggyExplanation ||
        'Output did not match all expected test cases. Double-check return values and print formatting.',
      outputs: exercise.visibleTestCases.map(() => 'Mismatch'),
    };
  }

  return {
    passed: true,
    passedTests: totalAll,
    flaggedLine: null,
    errorExplanation: null,
    outputs: exercise.visibleTestCases.map((tc) => tc.expectedOutput),
  };
}

function maybeCompleteParentLesson(
  accountId: string,
  store: StudentProgressStore,
  lessonId: string,
) {
  if (!isLessonCompletedForStore(lessonId, store)) {
    return;
  }
  store.lessonStatus[lessonId] = { status: 'Completed', completionPercent: 100 };
  if (!store.lessonPointsAwarded[lessonId]) {
    store.lessonPointsAwarded[lessonId] = true;
    const lesson = SEED_LESSONS.find((l) => l.id === lessonId);
    awardPoints(accountId, store, 10, `Completed lesson: ${lesson?.title ?? lessonId}`);
  }
}

function buildLessonDetail(lessonId: string, store: StudentProgressStore): LessonDetail | null {
  const lesson = SEED_LESSONS.find((l) => l.id === lessonId);
  if (!lesson) return null;
  const unit = SEED_UNITS.find((u) => u.id === lesson.unitId)!;
  const subject = SEED_SUBJECTS.find((s) => s.id === unit.subjectId)!;

  const subjectUnits = SEED_UNITS.filter((u) => u.subjectId === subject.id).sort(
    (a, b) => a.unitNumber - b.unitNumber,
  );
  const orderedLessons = subjectUnits.flatMap((u) =>
    SEED_LESSONS.filter((l) => l.unitId === u.id).sort((a, b) => a.orderIndex - b.orderIndex),
  );
  const idx = orderedLessons.findIndex((l) => l.id === lesson.id);

  const exercises = SEED_EXERCISES.filter((e) => e.lessonId === lesson.id);
  const progress = computeLessonStatusForStore(lesson.id, store);
  const glossaryTerms = SEED_GLOSSARY.filter((g) => lesson.glossaryTermIds.includes(g.id));
  const quiz = SEED_ASSESSMENTS.find((a) => a.kind === 'quiz' && a.lessonId === lesson.id) ?? null;
  const quizAttempts = quiz ? (store.assessmentAttempts[quiz.id]?.length ?? 0) : 0;

  return {
    id: lesson.id,
    unitId: unit.id,
    unitTitle: `Unit ${unit.unitNumber}: ${unit.title}`,
    subjectId: subject.id,
    subjectTitle: subject.title,
    title: lesson.title,
    titleAr: lesson.titleAr,
    estimatedMinutes: lesson.estimatedMinutes,
    textbookReference: lesson.textbookReference,
    contentMarkdown: lesson.contentMarkdown,
    status: progress.status,
    completionPercent: progress.completionPercent,
    hasExercises: exercises.length > 0,
    canMarkComplete: exercises.length === 0,
    previousLessonId: idx > 0 ? orderedLessons[idx - 1]!.id : null,
    nextLessonId: idx >= 0 && idx < orderedLessons.length - 1 ? orderedLessons[idx + 1]!.id : null,
    resources: lesson.resources,
    glossaryTerms,
    exercises: exercises.map((ex) => {
      const state = store.exerciseState[ex.id];
      return {
        id: ex.id,
        title: ex.title,
        difficulty: ex.difficulty,
        status: state?.status ?? 'NotStarted',
        submissionsUsed: state?.submissions.length ?? 0,
        maxSubmissions: 5,
      };
    }),
    quiz: quiz
      ? {
          id: quiz.id,
          title: quiz.title,
          questionCount: quiz.questionIds.length,
          attemptsUsed: quizAttempts,
          maxAttempts: quiz.maxAttempts,
          locked: progress.status !== 'Completed',
        }
      : null,
  };
}

function submitAssessmentAttempt(
  accountId: string,
  store: StudentProgressStore,
  assessmentId: string,
  attemptId: string,
  submittedAnswers: Record<string, string>,
): AssessmentAttemptResult | null {
  const assessment = SEED_ASSESSMENTS.find((a) => a.id === assessmentId);
  if (!assessment) return null;

  const prevAttempts = store.assessmentAttempts[assessmentId] ?? [];
  const runtime = store.activeAttempts[attemptId];
  const attemptNo = runtime?.attemptNo ?? prevAttempts.length + 1;

  const questions = assessment.questionIds
    .map((qid) => SEED_QUESTIONS.find((q) => q.id === qid))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  let score = 0;
  const topicTallies = new Map<string, { correct: number; total: number }>();
  const weakLessonMap = new Map<string, { correct: number; total: number }>();

  const resultQuestions = questions.map((q) => {
    const chosenId = submittedAnswers[q.id] ?? null;
    const chosenOpt = q.options.find((o) => o.id === chosenId) ?? null;
    const correctOpt = q.options.find((o) => o.id === q.correctOptionId)!;
    const isCorrect = chosenId === q.correctOptionId;
    if (isCorrect) score += 1;

    const tally = topicTallies.get(q.topicTitle) ?? { correct: 0, total: 0 };
    tally.total += 1;
    if (isCorrect) tally.correct += 1;
    topicTallies.set(q.topicTitle, tally);

    const lt = weakLessonMap.get(q.lessonId) ?? { correct: 0, total: 0 };
    lt.total += 1;
    if (isCorrect) lt.correct += 1;
    weakLessonMap.set(q.lessonId, lt);

    return {
      questionId: q.id,
      questionText: q.questionText,
      chosenOptionId: chosenId,
      chosenOptionText: chosenOpt?.optionText ?? null,
      correctOptionId: q.correctOptionId,
      correctOptionText: correctOpt.optionText,
      correct: isCorrect,
      explanation: q.explanation,
    };
  });

  const allScores = [...prevAttempts.map((a) => a.score), score];
  const countedScore = assessment.scorePolicy === 'Highest' ? Math.max(...allScores) : score;

  const prevAwardedCount = store.assessmentAwardedCountedCorrect[assessmentId] ?? 0;
  const newlyCountedCorrect = Math.max(0, countedScore - prevAwardedCount);
  if (newlyCountedCorrect > 0) {
    store.assessmentAwardedCountedCorrect[assessmentId] = countedScore;
  }
  const pointsAwarded = newlyCountedCorrect * 5;
  const { totalPoints, newBadge } = awardPoints(
    accountId,
    store,
    pointsAwarded,
    `${assessment.kind === 'mockExam' ? 'Mock exam' : 'Quiz'}: ${assessment.title}`,
  );

  const weakTopics: WeakTopicItem[] = [];
  weakLessonMap.forEach((stat, lessonId) => {
    const acc = Math.round((stat.correct / stat.total) * 100);
    store.weakTopicAccuracy[lessonId] = acc;
    if (acc < 80) {
      const lesson = SEED_LESSONS.find((l) => l.id === lessonId);
      const unit = lesson ? SEED_UNITS.find((u) => u.id === lesson.unitId) : undefined;
      if (lesson && unit) {
        weakTopics.push({
          unitId: unit.id,
          unitTitle: `Unit ${unit.unitNumber}: ${unit.title}`,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          accuracyPercent: acc,
        });
      }
    }
  });

  const recUnavailable = getMockFailFlags().recommendationsUnavailable;
  const recommendations: RecommendationItem[] = recUnavailable
    ? []
    : weakTopics.slice(0, 3).map((w) => ({
        lessonId: w.lessonId,
        lessonTitle: w.lessonTitle,
        unitTitle: w.unitTitle,
        reason: `Scored ${w.accuracyPercent}% on related questions — quick revision recommended.`,
      }));

  const result: AssessmentAttemptResult = {
    attemptId,
    assessmentId,
    kind: assessment.kind,
    title: assessment.title,
    score,
    maxScore: questions.length,
    countedScore,
    scorePolicy: assessment.scorePolicy,
    attemptNo,
    attemptsRemaining: Math.max(0, assessment.maxAttempts - (prevAttempts.length + 1)),
    pointsAwarded,
    totalPoints,
    newBadge,
    submittedAt: new Date().toISOString(),
    questions: resultQuestions,
    topicBreakdown:
      assessment.kind === 'mockExam'
        ? Array.from(topicTallies.entries()).map(([topicTitle, t]) => ({
            topicTitle,
            correct: t.correct,
            total: t.total,
          }))
        : undefined,
    weakTopics,
    recommendationsStatus: recUnavailable ? 'unavailable' : 'available',
    recommendations,
  };

  store.assessmentAttempts[assessmentId] = [...prevAttempts, result];
  delete store.activeAttempts[attemptId];
  return result;
}

export const studentHandlers = [
  // User profile, linking code, password change, account deletion
  http.get('*/api/v1/users/me/linking-code', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    return HttpResponse.json(store.linkingCode, { status: 200 });
  }),

  http.put('*/api/v1/users/profile', async ({ request }) => {
    const auth = getMockAccountFromRequest(request);
    if (!auth) return problem(401, 'INVALID_CREDENTIALS', 'Authentication required.');
    const body = (await request.json()) as {
      fullName?: string;
      gender?: 'Male' | 'Female' | null;
      leaderboardOptIn?: boolean;
      avatarKey?: string;
      governorateId?: string;
      cityId?: string;
      schoolName?: string;
      grade?: string;
      studyType?: 'General' | 'Azhar' | null;
    };
    const updated = updateMockAccount(auth.id, (acc) => {
      if (typeof body.fullName === 'string' && body.fullName.trim().length >= 2) {
        acc.fullName = body.fullName.trim();
      }
      if (body.gender !== undefined) {
        acc.gender = body.gender;
      }
      if (typeof body.leaderboardOptIn === 'boolean') {
        acc.leaderboardOptIn = body.leaderboardOptIn;
      }
      if (typeof body.avatarKey === 'string') acc.avatarKey = body.avatarKey;
      if (typeof body.governorateId === 'string') acc.governorateId = body.governorateId;
      if (typeof body.cityId === 'string') acc.cityId = body.cityId;
      if (typeof body.schoolName === 'string') acc.schoolName = body.schoolName.trim();
      if (typeof body.grade === 'string' && body.grade.trim().length > 0) {
        acc.grade = body.grade.trim();
      }
      if (body.studyType === null) acc.studyType = undefined;
      else if (body.studyType === 'General' || body.studyType === 'Azhar')
        acc.studyType = body.studyType;
      acc.isFirstLogin = false;
    });
    if (!updated) return problem(404, 'UNKNOWN_ERROR', 'User not found.');
    return HttpResponse.json(
      {
        id: updated.id,
        fullName: updated.fullName,
        email: updated.email,
        role: updated.role,
        gender: updated.gender,
        avatarKey: updated.avatarKey,
        governorateId: updated.governorateId,
        cityId: updated.cityId,
        schoolName: updated.schoolName,
        grade: updated.grade,
        studyType: updated.studyType,
        leaderboardOptIn: updated.leaderboardOptIn,
        totalPoints: updated.totalPoints,
        isFirstLogin: updated.isFirstLogin,
      },
      { status: 200 },
    );
  }),

  http.post('*/api/v1/auth/change-password', async ({ request }) => {
    const auth = getMockAccountFromRequest(request);
    if (!auth) return problem(401, 'INVALID_CREDENTIALS', 'Authentication required.');
    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    };
    if (body.currentPassword !== auth.password) {
      return problem(400, 'INVALID_CREDENTIALS', 'Current password is incorrect.');
    }
    if (!isStrongPassword(body.newPassword || '') || body.newPassword !== body.confirmPassword) {
      return problem(400, 'VALIDATION_FAILED', 'New password does not meet requirements.');
    }
    updateMockAccount(auth.id, (acc) => {
      acc.password = body.newPassword!;
    });
    return new HttpResponse(null, { status: 204 });
  }),

  http.delete('*/api/v1/users/me', ({ request }) => {
    const auth = getMockAccountFromRequest(request);
    if (!auth) return problem(401, 'INVALID_CREDENTIALS', 'Authentication required.');
    deleteMockAccount(auth.id);
    return new HttpResponse(null, { status: 204 });
  }),

  // Curriculum: subjects, units, lessons, glossary
  http.get('*/api/v1/subjects', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);

    const items = catalog.subjects.map((sub) => {
      const units = catalog.units
        .filter((u) => u.subjectId === sub.id)
        .sort((a, b) => a.unitNumber - b.unitNumber);
      const lessons = units.flatMap((u) =>
        catalog.lessons
          .filter((l) => l.unitId === u.id)
          .sort((a, b) => a.orderIndex - b.orderIndex),
      );
      const completedLessons = lessons.filter(
        (l) => computeLessonStatusForStore(l.id, store).status === 'Completed',
      ).length;
      return {
        ...sub,
        totalUnits: units.length,
        totalLessons: lessons.length,
        completedLessons,
        completionPercent:
          lessons.length > 0 ? Math.round((completedLessons / lessons.length) * 100) : 0,
        firstLessonId: lessons[0]?.id ?? '',
      };
    });
    return HttpResponse.json(items, { status: 200 });
  }),

  http.get('*/api/v1/subjects/:subjectId/units', ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const subjectId = String(params.subjectId);
    if (!catalog.subjectIds.has(subjectId)) {
      return HttpResponse.json([], { status: 200 });
    }
    const units = catalog.units
      .filter((u) => u.subjectId === subjectId)
      .sort((a, b) => a.unitNumber - b.unitNumber);

    const payload: UnitWithLessons[] = units.map((unit) => {
      const lessons = SEED_LESSONS.filter((l) => l.unitId === unit.id)
        .sort((a, b) => a.orderIndex - b.orderIndex)
        .map((lesson) => {
          const exercises = SEED_EXERCISES.filter((e) => e.lessonId === lesson.id);
          const quiz = SEED_ASSESSMENTS.find((a) => a.kind === 'quiz' && a.lessonId === lesson.id);
          const progress = computeLessonStatusForStore(lesson.id, store);
          const solvedExerciseCount = exercises.filter(
            (e) => store.exerciseState[e.id]?.status === 'Solved',
          ).length;
          return {
            id: lesson.id,
            title: lesson.title,
            titleAr: lesson.titleAr,
            orderIndex: lesson.orderIndex,
            estimatedMinutes: lesson.estimatedMinutes,
            textbookPage: lesson.textbookPage,
            status: progress.status,
            completionPercent: progress.completionPercent,
            hasExercises: exercises.length > 0,
            exerciseCount: exercises.length,
            solvedExerciseCount,
            hasQuiz: Boolean(quiz),
            quizId: quiz?.id ?? null,
            firstExerciseId: exercises[0]?.id ?? null,
          };
        });
      const completedLessons = lessons.filter((l) => l.status === 'Completed').length;
      return {
        id: unit.id,
        subjectId: unit.subjectId,
        unitNumber: unit.unitNumber,
        title: unit.title,
        titleAr: unit.titleAr,
        totalLessons: lessons.length,
        completedLessons,
        completionPercent:
          lessons.length > 0 ? Math.round((completedLessons / lessons.length) * 100) : 0,
        lessons,
      };
    });

    return HttpResponse.json(payload, { status: 200 });
  }),

  http.get('*/api/v1/lessons/:lessonId', ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const lessonId = String(params.lessonId);
    const seed = SEED_LESSONS.find((l) => l.id === lessonId);
    if (!seed) {
      return problem(404, 'CONTENT_NOT_PUBLISHED', 'Lesson not found.');
    }
    if (!catalog.lessonIds.has(lessonId)) {
      return problem(403, 'FORBIDDEN', 'This lesson belongs to another grade.');
    }
    store.lastOpenedLessonId = lessonId;
    store.lastOpenedAt = new Date().toISOString();
    if (!store.lessonStatus[lessonId]) {
      store.lessonStatus[lessonId] = { status: 'InProgress', completionPercent: 25 };
    }
    updateMockAccount(account.id, (acc) => {
      acc.isFirstLogin = false;
    });

    return HttpResponse.json(buildLessonDetail(lessonId, store), { status: 200 });
  }),

  http.patch('*/api/v1/lessons/:lessonId/progress', async ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const lessonId = String(params.lessonId);
    const seed = SEED_LESSONS.find((l) => l.id === lessonId);
    if (!seed) {
      return problem(404, 'CONTENT_NOT_PUBLISHED', 'Lesson not found.');
    }
    if (!catalog.lessonIds.has(lessonId)) {
      return problem(403, 'FORBIDDEN', 'This lesson belongs to another grade.');
    }
    const body = (await request.json()) as { status?: LessonStatus; completionPercent?: number };

    const exercises = SEED_EXERCISES.filter((e) => e.lessonId === lessonId);
    if (
      body.status === 'Completed' &&
      exercises.length > 0 &&
      !isLessonCompletedForStore(lessonId, store)
    ) {
      return problem(
        409,
        'VALIDATION_FAILED',
        'Finish all exercises in this lesson before marking it complete.',
      );
    }

    const nextStatus: LessonStatus = body.status ?? 'InProgress';
    const nextPct = nextStatus === 'Completed' ? 100 : (body.completionPercent ?? 50);
    store.lessonStatus[lessonId] = { status: nextStatus, completionPercent: nextPct };

    let pointsAwarded = 0;
    let totalPoints = account.totalPoints ?? 0;
    let newBadge: BadgeLevel | null = null;

    if (nextStatus === 'Completed' && !store.lessonPointsAwarded[lessonId]) {
      store.lessonPointsAwarded[lessonId] = true;
      pointsAwarded = 10;
      const lesson = SEED_LESSONS.find((l) => l.id === lessonId);
      const res = awardPoints(
        account.id,
        store,
        10,
        `Completed lesson: ${lesson?.title ?? lessonId}`,
      );
      totalPoints = res.totalPoints;
      newBadge = res.newBadge;
    }

    return HttpResponse.json(
      {
        status: nextStatus,
        completionPercent: nextPct,
        pointsAwarded,
        totalPoints,
        newBadge,
      },
      { status: 200 },
    );
  }),

  http.get('*/api/v1/lessons/:lessonId/summary', ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const catalog = getScopedSeedCatalog(account.grade);
    const lesson = SEED_LESSONS.find((l) => l.id === String(params.lessonId));
    if (!lesson) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Lesson not found.');
    if (!catalog.lessonIds.has(lesson.id)) {
      return problem(403, 'FORBIDDEN', 'This lesson belongs to another grade.');
    }
    return HttpResponse.json(
      {
        lessonId: lesson.id,
        title: lesson.title,
        summaryMarkdown: lesson.summaryMarkdown,
        keyTakeaways: lesson.keyTakeaways,
      },
      { status: 200 },
    );
  }),

  http.get('*/api/v1/glossary', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const catalog = getScopedSeedCatalog(account.grade);
    const url = new URL(request.url);
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const lessonId = url.searchParams.get('lessonId');
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') || 20));
    let list = catalog.glossary;
    if (lessonId) {
      const lesson = catalog.lessons.find((l) => l.id === lessonId);
      list = lesson ? list.filter((g) => lesson.glossaryTermIds.includes(g.id)) : [];
    }
    if (search) {
      list = list.filter(
        (g) =>
          g.termEn.toLowerCase().includes(search) ||
          g.termAr.toLowerCase().includes(search) ||
          g.definitionEn.toLowerCase().includes(search) ||
          g.definitionAr.toLowerCase().includes(search),
      );
    }
    const start = (page - 1) * pageSize;
    return HttpResponse.json(
      {
        items: list.slice(start, start + pageSize),
        page,
        pageSize,
        totalCount: list.length,
      },
      { status: 200 },
    );
  }),

  // AI Tutor
  http.get('*/api/v1/ai/tutor/history', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const url = new URL(request.url);
    const lessonId = url.searchParams.get('lessonId');
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') || 50));

    if (lessonId && !catalog.lessonIds.has(lessonId)) {
      return problem(403, 'FORBIDDEN', 'This lesson belongs to another grade.');
    }

    let items = store.tutorHistory.filter(
      (m) =>
        (!m.lessonId || catalog.lessonIds.has(m.lessonId)) &&
        (!m.sources ||
          m.sources.every((s) => s.sourceType !== 'Lesson' || catalog.lessonIds.has(s.sourceId))),
    );
    if (lessonId) {
      items = items.filter(
        (m) =>
          m.lessonId === lessonId ||
          (!m.lessonId && m.sources?.some((s) => s.sourceId === lessonId)),
      );
    }
    const start = (page - 1) * pageSize;
    return HttpResponse.json(items.slice(start, start + pageSize), { status: 200 });
  }),

  http.post('*/api/v1/ai/tutor', async ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const body = (await request.json()) as {
      message?: string;
      lessonId?: string | null;
      mode?: 'default' | 'socratic';
    };
    if (body.lessonId && !catalog.lessonIds.has(body.lessonId)) {
      return problem(403, 'FORBIDDEN', 'This lesson belongs to another grade.');
    }
    const text = (body.message || '').trim();
    const lower = text.toLowerCase();
    const isSocratic = body.mode === 'socratic';

    if (getMockFailFlags().aiRateLimited || lower.includes('__rate_limit__')) {
      return problem(429, 'AI_RATE_LIMITED', 'AI rate limit reached.', {
        headers: { 'Retry-After': '15' },
      });
    }
    if (getMockFailFlags().aiUnavailable || lower.includes('__ai_down__')) {
      return problem(503, 'AI_UNAVAILABLE', 'The AI Tutor is busy right now.');
    }

    await delay(250);

    const outOfScope =
      /weather|football|soccer|pizza|recipe|movie|music|الطقس|مباراة|أكل|وصفة/.test(lower);

    const studentMsg: AiTutorMessage = {
      id: nextMockId('tut-u'),
      role: 'student',
      content: text,
      lessonId: body.lessonId ?? null,
      createdAt: new Date().toISOString(),
    };

    const lesson = body.lessonId
      ? catalog.lessons.find((l) => l.id === body.lessonId)
      : catalog.lessons[0];
    let answer: string;
    if (outOfScope) {
      answer =
        'I can only answer questions related to the Egyptian Baccalaureate Computer Science curriculum (Python, Algorithms, Web, and SQL).';
    } else if (isSocratic) {
      answer = `Let's solve this step by step (**${lesson?.title ?? 'Baccalaureate CS'}**):\n\n1. Before looking at the answer, what input value do we start with?\n2. If you trace the first iteration or condition on paper, what output would you expect? Share your guess and I'll guide the next step!`;
    } else if (lower.includes('example') || lower.includes('مثال')) {
      answer = `Here is a short Python example matching **${lesson?.title ?? 'your lesson'}**:\n\n\`\`\`python\nfor step in range(1, 4):\n    print("Step", step)\n\`\`\`\n\nNotice \`range(1, 4)\` runs for \`1, 2, 3\` and stops right before \`4\`.`;
    } else if (lower.includes('simple') || lower.includes('simply') || lower.includes('ببساطة')) {
      answer = `Think of **${lesson?.title ?? 'this topic'}** as giving step-by-step instructions where Python checks each condition from top to bottom and stops on the first match.`;
    } else {
      answer = `Great question on **${lesson?.title ?? 'Baccalaureate CS'}**! Focus on tracing variable values line by line — check boundary comparisons (\`>=\` vs \`>\`) and loop stop limits (\`n + 1\`).`;
    }

    const assistantMsg: AiTutorMessage = {
      id: nextMockId('tut-a'),
      role: 'assistant',
      content: answer,
      lessonId: body.lessonId ?? null,
      outOfScope,
      sources:
        outOfScope || !lesson
          ? []
          : [{ sourceType: 'Lesson', sourceId: lesson.id, title: lesson.title }],
      createdAt: new Date().toISOString(),
    };

    store.tutorHistory.push(studentMsg, assistantMsg);
    return HttpResponse.json(
      {
        answer: assistantMsg.content,
        outOfScope,
        sources: assistantMsg.sources ?? [],
      },
      { status: 200 },
    );
  }),

  // Exercises & Code Runner
  http.get('*/api/v1/exercises/:exerciseId', ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const exercise = SEED_EXERCISES.find((e) => e.id === String(params.exerciseId));
    if (!exercise) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Exercise not found.');
    if (!catalog.exerciseIds.has(exercise.id)) {
      return problem(403, 'FORBIDDEN', 'This exercise belongs to another grade.');
    }

    const lesson = SEED_LESSONS.find((l) => l.id === exercise.lessonId)!;
    const exState = store.exerciseState[exercise.id];
    const status = exState?.status ?? 'NotStarted';
    const unlockedSolution =
      status === 'Solved' || status === 'Attempted' ? exercise.solutionCode : null;

    const payload: ExerciseDetail = {
      id: exercise.id,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      title: exercise.title,
      difficulty: exercise.difficulty,
      statementMarkdown: exercise.statementMarkdown,
      language: exercise.language,
      starterCode: exercise.starterCode,
      status,
      submissionsUsed: exState?.submissions.length ?? 0,
      maxSubmissions: 5,
      hintsUsed: exState?.hintsUsed ?? 0,
      maxHints: 2,
      hints: exercise.hints.slice(0, exState?.hintsUsed ?? 0),
      visibleTestCases: exercise.visibleTestCases,
      totalTestCount: exercise.visibleTestCases.length + exercise.hiddenTestCount,
      solutionCode: unlockedSolution,
      lastSubmissionId: exState?.submissions[0]?.id ?? null,
    };

    return HttpResponse.json(payload, { status: 200 });
  }),

  http.post('*/api/v1/code/run', async ({ request }) => {
    const { error } = requireStudent(request);
    if (error) return error;
    const body = (await request.json()) as {
      language?: string;
      sourceCode?: string;
      stdin?: string;
    };
    const code = body.sourceCode || '';

    if (getMockFailFlags().runnerUnavailable || code.includes('__RUNNER_DOWN__')) {
      return problem(503, 'RUNNER_UNAVAILABLE', 'Code runner is temporarily unavailable.');
    }

    await delay(180);

    if (code.includes('1 / 0') || code.includes('1/0')) {
      return HttpResponse.json(
        {
          status: 'RuntimeError',
          stdout: '',
          stderr: 'ZeroDivisionError: division by zero (line 1)',
          timeMs: 12,
        },
        { status: 200 },
      );
    }

    const printMatches = [...code.matchAll(/print\((.+)\)/g)].map((m) =>
      (m[1] ?? '').replace(/^["']|["']$/g, ''),
    );
    let simulatedOut = printMatches.join('\n');
    if (code.includes('range(1, n + 1)') && code.includes('factorial(5)')) {
      simulatedOut = '120';
    } else if (code.includes('range(1, n)') && code.includes('factorial(5)')) {
      simulatedOut = '24';
    } else if (code.includes('classify_grade(92)') && code.includes('score >= 90')) {
      simulatedOut = 'Distinction';
    } else if (
      code.includes('binary_search([10, 24, 35, 48, 62], 48)') &&
      code.includes('arr[mid] == target')
    ) {
      simulatedOut = '3';
    } else if (body.stdin?.trim()) {
      simulatedOut = simulatedOut
        ? `${simulatedOut}\n[stdin] ${body.stdin.trim()}`
        : `[stdin] ${body.stdin.trim()}`;
    }

    return HttpResponse.json(
      {
        status: 'Accepted',
        stdout: simulatedOut || '(program finished with no stdout)',
        stderr: '',
        timeMs: 38,
      },
      { status: 200 },
    );
  }),

  http.post('*/api/v1/exercises/:exerciseId/submit', async ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const exerciseId = String(params.exerciseId);
    const exercise = SEED_EXERCISES.find((e) => e.id === exerciseId);
    if (!exercise) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Exercise not found.');
    if (!catalog.exerciseIds.has(exercise.id)) {
      return problem(403, 'FORBIDDEN', 'This exercise belongs to another grade.');
    }

    const body = (await request.json()) as { language?: string; sourceCode?: string };
    const code = body.sourceCode || '';

    if (getMockFailFlags().runnerUnavailable || code.includes('__RUNNER_DOWN__')) {
      return problem(503, 'RUNNER_UNAVAILABLE', 'Code runner is temporarily unavailable.');
    }

    const exState = store.exerciseState[exerciseId] ?? {
      status: 'NotStarted' as const,
      submissions: [],
      hintsUsed: 0,
      pointsAwarded: false,
      reviews: {},
    };
    store.exerciseState[exerciseId] = exState;

    if (exState.submissions.length >= 5) {
      return problem(409, 'SUBMISSION_LIMIT_REACHED', 'You have used all 5 submissions.');
    }

    await delay(200);

    const evalRes = evaluateExerciseCode(exercise, code);
    const attemptNo = exState.submissions.length + 1;
    const totalTests = exercise.visibleTestCases.length + exercise.hiddenTestCount;
    const submissionId = nextMockId(`sub-${exerciseId}`);

    // Business rule 9.3: Once Solved, later failing attempts keep exercise Solved.
    const nextStatus =
      exState.status === 'Solved'
        ? 'Solved'
        : evalRes.passed
          ? 'Solved'
          : attemptNo >= 5
            ? 'Attempted'
            : 'NotStarted';

    exState.status = nextStatus;

    let pointsAwarded = 0;
    let totalPoints = account.totalPoints ?? 0;
    if (evalRes.passed && !exState.pointsAwarded) {
      exState.pointsAwarded = true;
      pointsAwarded = 20;
      const res = awardPoints(account.id, store, 20, `Solved exercise: ${exercise.title}`);
      totalPoints = res.totalPoints;
    }

    exState.submissions.unshift({
      id: submissionId,
      attemptNo,
      status: evalRes.passed ? 'Solved' : 'Attempted',
      passedTests: evalRes.passedTests,
      totalTests,
      submittedAt: new Date().toISOString(),
      sourceCode: code,
    });

    if (evalRes.passed) {
      const aiDown = getMockFailFlags().aiUnavailable || code.includes('__AI_DOWN__');
      const aiPending = code.includes('__AI_PENDING__');
      exState.reviews[submissionId] = aiDown
        ? {
            submissionId,
            status: 'unavailable',
            whatWentWell: [],
            howToImprove: [],
          }
        : aiPending
          ? {
              submissionId,
              status: 'pending',
              whatWentWell: [],
              howToImprove: [],
            }
          : {
              submissionId,
              status: 'completed',
              whatWentWell: [
                'All visible and hidden Baccalaureate edge cases passed.',
                'Readable variable naming and clean loop boundaries.',
              ],
              howToImprove: ['Consider adding a concise docstring explaining the time complexity.'],
            };
    }

    maybeCompleteParentLesson(account.id, store, exercise.lessonId);
    updateMockAccount(account.id, (acc) => {
      totalPoints = acc.totalPoints ?? totalPoints;
    });

    const payload: ExerciseSubmissionResult = {
      submissionId,
      attemptNo,
      attemptsRemaining: Math.max(0, 5 - attemptNo),
      status: nextStatus === 'NotStarted' ? 'Attempted' : nextStatus,
      passedTests: evalRes.passedTests,
      totalTests,
      visibleResults: exercise.visibleTestCases.map((tc, i) => ({
        testCaseId: tc.id,
        passed: evalRes.passed || i === 0,
        actualOutput: evalRes.outputs[i] ?? tc.expectedOutput,
      })),
      flaggedLine: evalRes.flaggedLine,
      errorExplanation: evalRes.errorExplanation,
      pointsAwarded,
      totalPoints,
      solutionCode:
        nextStatus === 'Solved' || nextStatus === 'Attempted' ? exercise.solutionCode : null,
      aiReview: evalRes.passed
        ? {
            status: code.includes('__AI_PENDING__')
              ? 'pending'
              : (exState.reviews[submissionId]?.status ?? 'completed'),
          }
        : null,
    };

    return HttpResponse.json(payload, { status: 201 });
  }),

  http.post('*/api/v1/exercises/:exerciseId/hints', ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const exerciseId = String(params.exerciseId);
    const exercise = SEED_EXERCISES.find((e) => e.id === exerciseId);
    if (!exercise) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Exercise not found.');
    if (!catalog.exerciseIds.has(exercise.id)) {
      return problem(403, 'FORBIDDEN', 'This exercise belongs to another grade.');
    }

    const exState = store.exerciseState[exerciseId] ?? {
      status: 'NotStarted' as const,
      submissions: [],
      hintsUsed: 0,
      pointsAwarded: false,
      reviews: {},
    };
    store.exerciseState[exerciseId] = exState;

    if (exState.hintsUsed >= 2) {
      return problem(409, 'HINT_LIMIT_REACHED', 'Both hints have already been used.');
    }

    const hintIndex = exState.hintsUsed;
    exState.hintsUsed += 1;
    return HttpResponse.json(
      {
        hintIndex,
        hintsUsed: exState.hintsUsed,
        maxHints: 2,
        hintText: exercise.hints[hintIndex] ?? '',
      },
      { status: 200 },
    );
  }),

  http.get('*/api/v1/exercises/:exerciseId/submissions', ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const exerciseId = String(params.exerciseId);
    const exercise = SEED_EXERCISES.find((e) => e.id === exerciseId);
    if (exercise && !catalog.exerciseIds.has(exercise.id)) {
      return problem(403, 'FORBIDDEN', 'This exercise belongs to another grade.');
    }
    const exState = store.exerciseState[exerciseId];
    return HttpResponse.json(exState?.submissions ?? [], { status: 200 });
  }),

  http.get(
    '*/api/v1/exercises/:exerciseId/submissions/:submissionId/review',
    ({ request, params }) => {
      const { account, error } = requireStudent(request);
      if (error) return error;
      const store = getOrCreateStudentStore(account.id);
      const catalog = getScopedSeedCatalog(account.grade);
      const exerciseId = String(params.exerciseId);
      const exercise = SEED_EXERCISES.find((e) => e.id === exerciseId);
      if (exercise && !catalog.exerciseIds.has(exercise.id)) {
        return problem(403, 'FORBIDDEN', 'This exercise belongs to another grade.');
      }
      const exState = store.exerciseState[exerciseId];
      const submissionId = String(params.submissionId);
      const review = exState?.reviews[submissionId];
      if (!review) {
        return HttpResponse.json(
          {
            submissionId,
            status: getMockFailFlags().aiUnavailable ? 'unavailable' : 'pending',
            whatWentWell: [],
            howToImprove: [],
          } satisfies AiCodeReviewResponse,
          { status: 200 },
        );
      }
      if (review.status === 'pending' && exState) {
        exState.reviews[submissionId] = {
          submissionId,
          status: 'completed',
          whatWentWell: [
            'All visible and hidden Baccalaureate edge cases passed.',
            'Readable variable naming and clean loop boundaries.',
          ],
          howToImprove: ['Consider adding a concise docstring explaining the time complexity.'],
        };
      }
      return HttpResponse.json(review, { status: 200 });
    },
  ),

  // Quizzes & Mock Exams
  http.get('*/api/v1/quizzes', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const url = new URL(request.url);
    const unitId = url.searchParams.get('unitId');
    const lessonId = url.searchParams.get('lessonId');

    let items = catalog.assessments
      .filter((a) => a.kind === 'quiz')
      .map((q) => buildAssessmentListItem(q, store));
    if (unitId) items = items.filter((i) => i.unitId === unitId);
    if (lessonId) items = items.filter((i) => i.lessonId === lessonId);
    return HttpResponse.json(items, { status: 200 });
  }),

  http.get('*/api/v1/mock-exams', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const items = catalog.assessments
      .filter((a) => a.kind === 'mockExam')
      .map((m) => buildAssessmentListItem(m, store));
    return HttpResponse.json(items, { status: 200 });
  }),

  http.get('*/api/v1/quizzes/:assessmentId', ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const assessment = SEED_ASSESSMENTS.find(
      (a) => a.kind === 'quiz' && a.id === String(params.assessmentId),
    );
    if (!assessment) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Quiz not found.');
    if (!catalog.assessmentIds.has(assessment.id)) {
      return problem(403, 'FORBIDDEN', 'This quiz belongs to another grade.');
    }
    return HttpResponse.json(buildAssessmentDetail(assessment, store), { status: 200 });
  }),

  http.get('*/api/v1/mock-exams/:assessmentId', ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const assessment = SEED_ASSESSMENTS.find(
      (a) => a.kind === 'mockExam' && a.id === String(params.assessmentId),
    );
    if (!assessment) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Mock exam not found.');
    if (!catalog.assessmentIds.has(assessment.id)) {
      return problem(403, 'FORBIDDEN', 'This mock exam belongs to another grade.');
    }
    return HttpResponse.json(buildAssessmentDetail(assessment, store), { status: 200 });
  }),

  ...(['quizzes', 'mock-exams'] as const).flatMap((kindPath) => {
    const expectedKind = kindPath === 'mock-exams' ? 'mockExam' : 'quiz';
    return [
      http.post(`*/api/v1/${kindPath}/:assessmentId/attempts`, ({ request, params }) => {
        const { account, error } = requireStudent(request);
        if (error) return error;
        const store = getOrCreateStudentStore(account.id);
        const catalog = getScopedSeedCatalog(account.grade);
        const assessment = SEED_ASSESSMENTS.find(
          (a) => a.kind === expectedKind && a.id === String(params.assessmentId),
        );
        if (!assessment) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Assessment not found.');
        if (!catalog.assessmentIds.has(assessment.id)) {
          return problem(403, 'FORBIDDEN', 'This assessment belongs to another grade.');
        }

        if (assessment.lessonId && !isLessonCompletedForStore(assessment.lessonId, store)) {
          return problem(
            403,
            'CONTENT_NOT_PUBLISHED',
            'Complete the lesson before starting this quiz.',
          );
        }

        const attempts = store.assessmentAttempts[assessment.id] ?? [];
        if (attempts.length >= assessment.maxAttempts) {
          return problem(409, 'ATTEMPT_LIMIT_REACHED', 'Maximum 3 attempts used.');
        }

        const attemptId = nextMockId(`att-${assessment.id}`);
        const startedAt = new Date().toISOString();
        const expiresAt = assessment.durationMinutes
          ? new Date(Date.now() + assessment.durationMinutes * 60_000).toISOString()
          : null;

        store.activeAttempts[attemptId] = {
          attemptId,
          assessmentId: assessment.id,
          attemptNo: attempts.length + 1,
          startedAt,
          expiresAt,
          savedAnswers: {},
        };

        const questions: AssessmentQuestionItem[] = assessment.questionIds
          .map((qid) => SEED_QUESTIONS.find((q) => q.id === qid))
          .filter((q): q is NonNullable<typeof q> => Boolean(q))
          .map((q) => ({
            id: q.id,
            questionText: q.questionText,
            questionType: q.questionType,
            topicTitle: q.topicTitle,
            options: q.options,
          }));

        const payload: StartedAssessmentAttempt = {
          attemptId,
          assessmentId: assessment.id,
          kind: assessment.kind,
          title: assessment.title,
          attemptNo: attempts.length + 1,
          durationMinutes: assessment.durationMinutes,
          startedAt,
          expiresAt,
          questions,
          savedAnswers: {},
        };

        return HttpResponse.json(payload, { status: 201 });
      }),

      http.put(
        `*/api/v1/${kindPath}/:assessmentId/attempts/:attemptId/answers`,
        async ({ request, params }) => {
          const { account, error } = requireStudent(request);
          if (error) return error;
          const store = getOrCreateStudentStore(account.id);
          const catalog = getScopedSeedCatalog(account.grade);
          const assessmentId = String(params.assessmentId);
          if (!catalog.assessmentIds.has(assessmentId)) {
            return problem(403, 'FORBIDDEN', 'This assessment belongs to another grade.');
          }
          const attempt = store.activeAttempts[String(params.attemptId)];
          if (!attempt) return problem(404, 'ATTEMPT_ALREADY_SUBMITTED', 'Attempt not active.');
          const body = (await request.json()) as {
            answers?: Array<{ questionId: string; selectedOptionId: string }>;
          };
          body.answers?.forEach((a) => {
            attempt.savedAnswers[a.questionId] = a.selectedOptionId;
          });
          return new HttpResponse(null, { status: 204 });
        },
      ),

      http.post(
        `*/api/v1/${kindPath}/:assessmentId/attempts/:attemptId/submit`,
        async ({ request, params }) => {
          const { account, error } = requireStudent(request);
          if (error) return error;
          const store = getOrCreateStudentStore(account.id);
          const catalog = getScopedSeedCatalog(account.grade);
          const assessmentId = String(params.assessmentId);
          const attemptId = String(params.attemptId);
          if (!catalog.assessmentIds.has(assessmentId)) {
            return problem(403, 'FORBIDDEN', 'This assessment belongs to another grade.');
          }

          const existing = (store.assessmentAttempts[assessmentId] ?? []).find(
            (a) => a.attemptId === attemptId,
          );
          if (existing) {
            return problem(
              409,
              'ATTEMPT_ALREADY_SUBMITTED',
              'This attempt has already been submitted.',
            );
          }

          const body = (await request.json()) as {
            answers?: Array<{ questionId: string; selectedOptionId: string }>;
          };
          const answerMap: Record<string, string> = {};
          body.answers?.forEach((a) => {
            answerMap[a.questionId] = a.selectedOptionId;
          });

          const res = submitAssessmentAttempt(
            account.id,
            store,
            assessmentId,
            attemptId,
            answerMap,
          );
          if (!res) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Assessment not found.');
          return HttpResponse.json(res, { status: 200 });
        },
      ),

      http.get(`*/api/v1/${kindPath}/:assessmentId/attempts/:attemptId`, ({ request, params }) => {
        const { account, error } = requireStudent(request);
        if (error) return error;
        const store = getOrCreateStudentStore(account.id);
        const catalog = getScopedSeedCatalog(account.grade);
        const assessmentId = String(params.assessmentId);
        if (!catalog.assessmentIds.has(assessmentId)) {
          return problem(403, 'FORBIDDEN', 'This assessment belongs to another grade.');
        }
        const attempts = store.assessmentAttempts[assessmentId] ?? [];
        const found = attempts.find((a) => a.attemptId === String(params.attemptId));
        if (!found) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Attempt result not found.');
        return HttpResponse.json(found, { status: 200 });
      }),
    ];
  }),

  // Progress & Recommendations
  http.get('*/api/v1/progress/overview', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);

    const completedLessons = catalog.lessons.filter(
      (l) => computeLessonStatusForStore(l.id, store).status === 'Completed',
    );
    const overallCompletionPercent =
      catalog.lessons.length > 0
        ? Math.round((completedLessons.length / catalog.lessons.length) * 100)
        : 0;

    const lastSeed =
      store.lastOpenedLessonId && catalog.lessonIds.has(store.lastOpenedLessonId)
        ? catalog.lessons.find((l) => l.id === store.lastOpenedLessonId)
        : null;
    const lastUnit = lastSeed ? catalog.units.find((u) => u.id === lastSeed.unitId) : null;
    const lastSub = lastUnit ? catalog.subjects.find((s) => s.id === lastUnit.subjectId) : null;
    const lastProgress = lastSeed
      ? computeLessonStatusForStore(lastSeed.id, store).completionPercent
      : 0;

    const assessmentsHistory = Object.values(store.assessmentAttempts)
      .flat()
      .filter((a) => catalog.assessmentIds.has(a.assessmentId))
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
      .map((a) => ({
        id: a.attemptId,
        assessmentId: a.assessmentId,
        kind: a.kind,
        title: a.title,
        score: a.score,
        maxScore: a.maxScore,
        countedScore: a.countedScore,
        submittedAt: a.submittedAt,
      }));

    const strongTopics = completedLessons.slice(0, 3).map((l) => {
      const u = catalog.units.find((unit) => unit.id === l.unitId)!;
      return {
        lessonId: l.id,
        lessonTitle: l.title,
        unitTitle: `Unit ${u.unitNumber}: ${u.title}`,
        accuracyPercent: 92,
      };
    });

    const overview: ProgressOverview = {
      overallCompletionPercent,
      completedLessonsCount: completedLessons.length,
      totalLessonsCount: catalog.lessons.length,
      totalPoints: account.totalPoints ?? 0,
      streak: account.streak,
      lastOpenedLesson:
        lastSeed && lastUnit && lastSub
          ? {
              lessonId: lastSeed.id,
              lessonTitle: lastSeed.title,
              unitId: lastUnit.id,
              unitTitle: `Unit ${lastUnit.unitNumber}: ${lastUnit.title}`,
              subjectTitle: lastSub.title,
              completionPercent: lastProgress,
              lastUpdated: store.lastOpenedAt || new Date().toISOString(),
            }
          : null,
      units: catalog.units.map((u) => {
        const sub = catalog.subjects.find((s) => s.id === u.subjectId)!;
        const unitLessons = catalog.lessons.filter((l) => l.unitId === u.id);
        const done = unitLessons.filter(
          (l) => computeLessonStatusForStore(l.id, store).status === 'Completed',
        ).length;
        return {
          unitId: u.id,
          unitTitle: `Unit ${u.unitNumber}: ${u.title}`,
          subjectTitle: sub.title,
          completedLessons: done,
          totalLessons: unitLessons.length,
          completionPercent:
            unitLessons.length > 0 ? Math.round((done / unitLessons.length) * 100) : 0,
        };
      }),
      strongTopics,
      assessmentsHistory,
    };

    return HttpResponse.json(overview, { status: 200 });
  }),

  http.get('*/api/v1/progress/weak-topics', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const items: WeakTopicItem[] = Object.entries(store.weakTopicAccuracy)
      .filter(([lessonId, acc]) => acc < 80 && catalog.lessonIds.has(lessonId))
      .slice(0, 3)
      .map(([lessonId, accuracyPercent]) => {
        const l = catalog.lessons.find((item) => item.id === lessonId)!;
        const u = catalog.units.find((unit) => unit.id === l.unitId)!;
        return {
          unitId: u.id,
          unitTitle: `Unit ${u.unitNumber}: ${u.title}`,
          lessonId: l.id,
          lessonTitle: l.title,
          accuracyPercent,
        };
      });
    return HttpResponse.json(items, { status: 200 });
  }),

  http.get('*/api/v1/recommendations', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);
    const unfinished = catalog.lessons
      .filter((l) => computeLessonStatusForStore(l.id, store).status !== 'Completed')
      .slice(0, 3);

    const recs: RecommendationItem[] = unfinished.map((l, idx) => {
      const u = catalog.units.find((unit) => unit.id === l.unitId)!;
      return {
        lessonId: l.id,
        lessonTitle: l.title,
        unitTitle: `Unit ${u.unitNumber}: ${u.title}`,
        reason:
          idx === 0
            ? 'Next step on your active unit path.'
            : idx === 1
              ? 'Builds core skills tested in upcoming assessments.'
              : 'Strengthens exam-weighted topics.',
      };
    });
    return HttpResponse.json(recs, { status: 200 });
  }),

  // Gamification
  http.get('*/api/v1/gamification/me', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const totalPoints = account.totalPoints ?? 0;
    const badge = computeBadgeFromPoints(totalPoints);
    const payload: GamificationOverview = {
      totalPoints,
      currentBadge: badge.currentBadge,
      nextBadge: badge.nextBadge,
      nextThresholdPoints: badge.nextThresholdPoints,
      pointsToNext: badge.pointsToNext,
      progressToNextPercent: badge.progressToNextPercent,
      streak: account.streak,
    };
    return HttpResponse.json(payload, { status: 200 });
  }),

  http.get('*/api/v1/gamification/badges', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const totalPoints = account.totalPoints ?? 0;
    const defs: BadgeDefinition[] = [
      {
        level: 'Bronze',
        name: 'Bronze Coder',
        thresholdPoints: 100,
        earned: totalPoints >= 100,
        earnedAt: totalPoints >= 100 ? '2026-12-01T14:10:00Z' : null,
      },
      {
        level: 'Silver',
        name: 'Silver Solver',
        thresholdPoints: 500,
        earned: totalPoints >= 500,
        earnedAt: totalPoints >= 500 ? '2026-12-08T18:00:00Z' : null,
      },
      {
        level: 'Gold',
        name: 'Gold Architect',
        thresholdPoints: 1500,
        earned: totalPoints >= 1500,
        earnedAt: null,
      },
      {
        level: 'Platinum',
        name: 'Platinum Baccalaureate',
        thresholdPoints: 3000,
        earned: totalPoints >= 3000,
        earnedAt: null,
      },
    ];
    return HttpResponse.json(defs, { status: 200 });
  }),

  http.get('*/api/v1/gamification/points-history', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') || 8));
    const start = (page - 1) * pageSize;
    return HttpResponse.json(
      {
        items: store.pointsHistory.slice(start, start + pageSize),
        page,
        pageSize,
        totalCount: store.pointsHistory.length,
      },
      { status: 200 },
    );
  }),

  http.get('*/api/v1/gamification/leaderboard', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const url = new URL(request.url);
    const board = url.searchParams.get('board') === 'weekly' ? 'weekly' : 'allTime';
    const callerPoints = account.totalPoints ?? 0;

    const peerSeeds = [
      { id: 'lb-1', fullName: 'Nourhan Ali', avatarKey: 'nourhan', allTime: 1820, weekly: 310 },
      { id: 'lb-2', fullName: 'Kamal Tarek', avatarKey: 'kamal', allTime: 1540, weekly: 290 },
      { id: 'lb-3', fullName: 'Mariam Hassan', avatarKey: 'mariam', allTime: 760, weekly: 195 },
      { id: 'lb-4', fullName: 'Omar Khaled', avatarKey: 'omar', allTime: 510, weekly: 160 },
      { id: 'lb-5', fullName: 'Hana Mostafa', avatarKey: 'salma', allTime: 280, weekly: 110 },
      { id: 'lb-6', fullName: 'Karim Nabil', avatarKey: 'karim', allTime: 120, weekly: 65 },
    ];

    const callerOptedIn = Boolean(account.leaderboardOptIn);
    const rawList = peerSeeds.map((p) => ({
      userId: p.id,
      fullName: p.fullName,
      avatarKey: p.avatarKey,
      totalPoints: board === 'weekly' ? p.weekly : p.allTime,
      isCurrentUser: false,
    }));

    const callerWeekly = Math.min(callerPoints, 215);
    const callerScore = board === 'weekly' ? callerWeekly : callerPoints;

    if (callerOptedIn) {
      rawList.push({
        userId: account.id,
        fullName: account.fullName,
        avatarKey: account.avatarKey || 'youssef',
        totalPoints: callerScore,
        isCurrentUser: true,
      });
    }

    const sorted: LeaderboardEntry[] = rawList
      .sort((a, b) => b.totalPoints - a.totalPoints)
      .map((item, idx) => ({
        rank: idx + 1,
        userId: item.userId,
        fullName: item.fullName,
        avatarKey: item.avatarKey,
        badgeLevel: computeBadgeFromPoints(item.totalPoints).currentBadge,
        totalPoints: item.totalPoints,
        isCurrentUser: item.isCurrentUser,
      }));

    const callerRow = callerOptedIn ? (sorted.find((e) => e.isCurrentUser) ?? null) : null;

    return HttpResponse.json(
      {
        board,
        optedIn: callerOptedIn,
        windowLabel:
          board === 'weekly' ? 'Saturday 00:00 – Friday 23:59 (Cairo UTC+2)' : 'All-Time Points',
        entries: sorted,
        callerRow,
      },
      { status: 200 },
    );
  }),

  // Community
  http.get('*/api/v1/community/posts', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const url = new URL(request.url);
    const lessonId = url.searchParams.get('lessonId');
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const status = url.searchParams.get('status') || 'all';
    const sort = url.searchParams.get('sort') || 'latest';
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') || 10));

    const allPosts = getCommunityPostsStore();
    const helperMap = new Map<
      string,
      { authorId: string; authorName: string; authorAvatarKey: string; solvedCount: number }
    >();
    let solvedQuestions = 0;
    for (const p of allPosts) {
      if (p.bestAnswerId) {
        solvedQuestions += 1;
        const best = p.answers.find((a) => a.id === p.bestAnswerId);
        if (best) {
          const existing = helperMap.get(best.authorId);
          if (existing) {
            existing.solvedCount += 1;
          } else {
            helperMap.set(best.authorId, {
              authorId: best.authorId,
              authorName: best.authorName,
              authorAvatarKey: best.authorAvatarKey,
              solvedCount: 1,
            });
          }
        }
      }
    }
    const topHelpers = Array.from(helperMap.values())
      .sort((a, b) => b.solvedCount - a.solvedCount)
      .slice(0, 3);

    let posts = [...allPosts];
    if (lessonId) {
      posts = posts.filter((p) => p.lessonId === lessonId);
    }
    if (status === 'unanswered') {
      posts = posts.filter((p) => !p.bestAnswerId);
    } else if (status === 'solved') {
      posts = posts.filter((p) => Boolean(p.bestAnswerId));
    }
    if (search) {
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.content.toLowerCase().includes(search) ||
          p.authorName.toLowerCase().includes(search),
      );
    }

    if (sort === 'popular') {
      posts.sort((a, b) => {
        const scoreB = (b.likedByUserIds?.length ?? 0) * 2 + b.answers.length * 3;
        const scoreA = (a.likedByUserIds?.length ?? 0) * 2 + a.answers.length * 3;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      });
    } else {
      posts.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    }

    const start = (page - 1) * pageSize;
    const paged = posts.slice(start, start + pageSize).map((p) => {
      const lesson = p.lessonId ? SEED_LESSONS.find((l) => l.id === p.lessonId) : null;
      const likes = p.likedByUserIds ?? [];
      const bestAns = p.bestAnswerId ? p.answers.find((a) => a.id === p.bestAnswerId) : null;
      return {
        id: p.id,
        title: p.title,
        lessonId: p.lessonId,
        lessonTitle: p.lessonTitle,
        lessonTitleAr: lesson?.titleAr ?? null,
        authorId: p.authorId,
        authorName: p.authorName,
        authorAvatarKey: p.authorAvatarKey,
        createdAt: p.createdAt,
        answerCount: p.answers.length,
        hasBestAnswer: Boolean(p.bestAnswerId),
        contentExcerpt: extractPlainExcerpt(p.content, 200),
        codeSnippet: extractFirstCodeSnippet(p.content),
        likesCount: likes.length,
        likedByMe: likes.includes(account.id),
        bestAnswerPreview: bestAns
          ? {
              authorName: bestAns.authorName,
              authorAvatarKey: bestAns.authorAvatarKey,
              content: extractPlainExcerpt(bestAns.content, 130),
            }
          : null,
      };
    });

    return HttpResponse.json(
      {
        items: paged,
        page,
        pageSize,
        totalCount: posts.length,
        summary: {
          totalQuestions: allPosts.length,
          solvedQuestions,
          topHelpers,
        },
      },
      { status: 200 },
    );
  }),

  http.post('*/api/v1/community/posts', async ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const body = (await request.json()) as {
      title?: string;
      content?: string;
      lessonId?: string | null;
    };
    const title = (body.title || '').trim();
    const content = (body.content || '').trim();
    if (title.length < 4 || content.length < 8) {
      return problem(400, 'VALIDATION_FAILED', 'Please provide a clear title and details.');
    }
    const lesson = body.lessonId ? SEED_LESSONS.find((l) => l.id === body.lessonId) : null;
    const newPost = {
      id: nextMockId('post'),
      title,
      content,
      lessonId: lesson?.id ?? null,
      lessonTitle: lesson?.title ?? null,
      authorId: account.id,
      authorName: account.fullName,
      authorAvatarKey: account.avatarKey || 'youssef',
      createdAt: new Date().toISOString(),
      bestAnswerId: null,
      likedByUserIds: [],
      answers: [],
    };
    getCommunityPostsStore().unshift(newPost);
    return HttpResponse.json(
      {
        id: newPost.id,
        title: newPost.title,
        content: newPost.content,
        lessonId: newPost.lessonId,
        lessonTitle: newPost.lessonTitle,
        lessonTitleAr: lesson?.titleAr ?? null,
        authorId: newPost.authorId,
        authorName: newPost.authorName,
        authorAvatarKey: newPost.authorAvatarKey,
        createdAt: newPost.createdAt,
        bestAnswerId: null,
        answers: [],
        answerCount: 0,
        hasBestAnswer: false,
        contentExcerpt: extractPlainExcerpt(content, 200),
        codeSnippet: extractFirstCodeSnippet(content),
        likesCount: 0,
        likedByMe: false,
        bestAnswerPreview: null,
      },
      { status: 201 },
    );
  }),

  http.get('*/api/v1/community/posts/:postId', ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const post = getCommunityPostsStore().find((p) => p.id === String(params.postId));
    if (!post) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Post not found.');

    const lesson = post.lessonId ? SEED_LESSONS.find((l) => l.id === post.lessonId) : null;
    const postLikes = post.likedByUserIds ?? [];

    const detail: CommunityPostDetail = {
      id: post.id,
      title: post.title,
      content: post.content,
      lessonId: post.lessonId,
      lessonTitle: post.lessonTitle,
      lessonTitleAr: lesson?.titleAr ?? null,
      authorId: post.authorId,
      authorName: post.authorName,
      authorAvatarKey: post.authorAvatarKey,
      createdAt: post.createdAt,
      answerCount: post.answers.length,
      hasBestAnswer: Boolean(post.bestAnswerId),
      bestAnswerId: post.bestAnswerId,
      likesCount: postLikes.length,
      likedByMe: postLikes.includes(account.id),
      reportedByMe: Boolean(post.reports?.some((r) => r.reporterId === account.id)),
      answers: post.answers.map((ans) => {
        const ansLikes = ans.likedByUserIds ?? [];
        return {
          id: ans.id,
          authorId: ans.authorId,
          authorName: ans.authorName,
          authorAvatarKey: ans.authorAvatarKey,
          content: ans.content,
          isBestAnswer: ans.isBestAnswer,
          createdAt: ans.createdAt,
          likesCount: ansLikes.length,
          likedByMe: ansLikes.includes(account.id),
        };
      }),
    };
    return HttpResponse.json(detail, { status: 200 });
  }),

  http.post('*/api/v1/community/posts/:postId/like', ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const post = getCommunityPostsStore().find((p) => p.id === String(params.postId));
    if (!post) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Post not found.');

    const likes = post.likedByUserIds ?? [];
    const exists = likes.includes(account.id);
    post.likedByUserIds = exists ? likes.filter((id) => id !== account.id) : [...likes, account.id];

    return HttpResponse.json(
      {
        postId: post.id,
        likedByMe: !exists,
        likesCount: post.likedByUserIds.length,
      },
      { status: 200 },
    );
  }),

  http.post('*/api/v1/community/posts/:postId/answers', async ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const post = getCommunityPostsStore().find((p) => p.id === String(params.postId));
    if (!post) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Post not found.');

    const body = (await request.json()) as { content?: string };
    const content = (body.content || '').trim();
    if (content.length < 3) {
      return problem(400, 'VALIDATION_FAILED', 'Answer cannot be empty.');
    }

    const answer = {
      id: nextMockId('ans'),
      authorId: account.id,
      authorName: account.fullName,
      authorAvatarKey: account.avatarKey || 'youssef',
      content,
      isBestAnswer: false,
      createdAt: new Date().toISOString(),
      likedByUserIds: [],
    };
    post.answers.push(answer);
    return HttpResponse.json(
      {
        id: answer.id,
        authorId: answer.authorId,
        authorName: answer.authorName,
        authorAvatarKey: answer.authorAvatarKey,
        content: answer.content,
        isBestAnswer: answer.isBestAnswer,
        createdAt: answer.createdAt,
        likesCount: 0,
        likedByMe: false,
      },
      { status: 201 },
    );
  }),

  http.post('*/api/v1/community/posts/:postId/answers/:answerId/like', ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const post = getCommunityPostsStore().find((p) => p.id === String(params.postId));
    if (!post) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Post not found.');
    const answer = post.answers.find((a) => a.id === String(params.answerId));
    if (!answer) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Answer not found.');

    const likes = answer.likedByUserIds ?? [];
    const exists = likes.includes(account.id);
    answer.likedByUserIds = exists
      ? likes.filter((id) => id !== account.id)
      : [...likes, account.id];

    return HttpResponse.json(
      {
        answerId: answer.id,
        likedByMe: !exists,
        likesCount: answer.likedByUserIds.length,
      },
      { status: 200 },
    );
  }),

  http.put('*/api/v1/community/posts/:postId', async ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const post = getCommunityPostsStore().find((p) => p.id === String(params.postId));
    if (!post) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Post not found.');
    if (post.authorId !== account.id) {
      return problem(403, 'FORBIDDEN', 'Only the post author can edit this post.');
    }

    const body = (await request.json()) as {
      title?: string;
      content?: string;
      lessonId?: string | null;
    };
    const title = (body.title ?? '').trim();
    const content = (body.content ?? '').trim();
    if (title.length < 3 || content.length < 3) {
      return problem(400, 'VALIDATION_FAILED', 'Title and content must be at least 3 characters.');
    }

    post.title = title;
    post.content = content;
    if (body.lessonId !== undefined) {
      const lesson = body.lessonId ? SEED_LESSONS.find((l) => l.id === body.lessonId) : null;
      post.lessonId = lesson?.id ?? null;
      post.lessonTitle = lesson?.title ?? null;
    }

    const lesson = post.lessonId ? SEED_LESSONS.find((l) => l.id === post.lessonId) : null;
    const postLikes = post.likedByUserIds ?? [];
    const detail: CommunityPostDetail = {
      id: post.id,
      title: post.title,
      content: post.content,
      lessonId: post.lessonId,
      lessonTitle: post.lessonTitle,
      lessonTitleAr: lesson?.titleAr ?? null,
      authorId: post.authorId,
      authorName: post.authorName,
      authorAvatarKey: post.authorAvatarKey,
      createdAt: post.createdAt,
      answerCount: post.answers.length,
      hasBestAnswer: Boolean(post.bestAnswerId),
      bestAnswerId: post.bestAnswerId,
      likesCount: postLikes.length,
      likedByMe: postLikes.includes(account.id),
      reportedByMe: Boolean(post.reports?.some((r) => r.reporterId === account.id)),
      answers: post.answers.map((ans) => {
        const ansLikes = ans.likedByUserIds ?? [];
        return {
          id: ans.id,
          authorId: ans.authorId,
          authorName: ans.authorName,
          authorAvatarKey: ans.authorAvatarKey,
          content: ans.content,
          isBestAnswer: ans.isBestAnswer,
          createdAt: ans.createdAt,
          likesCount: ansLikes.length,
          likedByMe: ansLikes.includes(account.id),
        };
      }),
    };
    return HttpResponse.json(detail, { status: 200 });
  }),

  http.delete('*/api/v1/community/posts/:postId/answers/:answerId', ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const post = getCommunityPostsStore().find((p) => p.id === String(params.postId));
    if (!post) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Post not found.');
    const idx = post.answers.findIndex((a) => a.id === String(params.answerId));
    if (idx === -1) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Answer not found.');
    if (post.answers[idx]!.authorId !== account.id) {
      return problem(403, 'FORBIDDEN', 'Only the answer author can delete this answer.');
    }
    const [removed] = post.answers.splice(idx, 1);
    if (removed && post.bestAnswerId === removed.id) {
      post.bestAnswerId = null;
    }
    return new HttpResponse(null, { status: 204 });
  }),

  http.post('*/api/v1/community/posts/:postId/report', async ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const post = getCommunityPostsStore().find((p) => p.id === String(params.postId));
    if (!post) return problem(404, 'CONTENT_NOT_PUBLISHED', 'Post not found.');

    const body = (await request.json()) as { reason?: string; answerId?: string };
    const reason = (body.reason || '').trim();
    if (reason.length < 3) {
      return problem(400, 'VALIDATION_FAILED', 'Please provide a brief reason.');
    }

    const reports = post.reports ?? [];
    reports.push({
      id: nextMockId('rep'),
      reporterId: account.id,
      reason,
      answerId: body.answerId,
      createdAt: new Date().toISOString(),
    });
    post.reports = reports;
    return HttpResponse.json({ reported: true }, { status: 201 });
  }),
];

export { getMockAccounts };
