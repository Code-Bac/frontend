import type { UserRole } from '../../lib/api/types';
import {
  ADMIN_CONTENT_TYPES,
  type AdminAuditLogItem,
  type AdminContentDataMap,
  type AdminContentListItem,
  type AdminContentRecord,
  type AdminContentType,
  type AdminRevisionDetail,
  type AiDraftQuestionItem,
  type AiKnowledgeSourceItem,
  type ExerciseContentData,
  type GlossaryContentData,
  type LessonContentData,
  type MockExamContentData,
  type QuestionContentData,
  type QuizContentData,
  type ResourceContentData,
  type RevisionStatus,
  type SubjectContentData,
  type SummaryContentData,
  type UnitContentData,
} from '../../features/admin/types';
import {
  SEED_ASSESSMENTS,
  SEED_EXERCISES,
  SEED_GLOSSARY,
  SEED_LESSONS,
  SEED_QUESTIONS,
  SEED_SUBJECTS,
  SEED_UNITS,
} from './studentData';

export interface StoredAdminContent<T extends AdminContentType = AdminContentType> {
  id: string;
  contentType: T;
  title: string;
  titleAr?: string;
  parentTitle: string;
  parentTitleAr?: string;
  revisionStatus: RevisionStatus;
  latestRevisionId: string | null;
  isDeleted: boolean;
  updatedAt: string;
  summaryMeta?: string;
  data: AdminContentDataMap[T];
}

export interface AdminMockStore {
  content: StoredAdminContent[];
  revisions: Map<string, AdminRevisionDetail>;
  aiDrafts: AiDraftQuestionItem[];
  auditLogs: AdminAuditLogItem[];
  aiSources: AiKnowledgeSourceItem[];
  seq: number;
}

let store: AdminMockStore | null = null;

function createSeedStore(): AdminMockStore {
  const content: StoredAdminContent[] = [];
  const revisions = new Map<string, AdminRevisionDetail>();

  // 1. Subjects
  for (const sub of SEED_SUBJECTS) {
    const data: SubjectContentData = {
      title: sub.title,
      titleAr: sub.titleAr,
      description: sub.subtitle,
      termLabel: sub.termLabel,
    };
    const revId = `rev-${sub.id}`;
    content.push({
      id: sub.id,
      contentType: 'subjects',
      title: sub.title,
      titleAr: sub.titleAr,
      parentTitle: sub.termLabel,
      parentTitleAr: sub.termLabel,
      revisionStatus: 'Published',
      latestRevisionId: revId,
      isDeleted: false,
      updatedAt: '2026-11-18T10:00:00Z',
      summaryMeta: `${SEED_UNITS.filter((u) => u.subjectId === sub.id).length} units`,
      data,
    });
    revisions.set(revId, {
      revisionId: revId,
      contentType: 'subjects',
      contentId: sub.id,
      revisionNumber: 1,
      status: 'Published',
      reviewerFeedback: null,
      reviewedAt: '2026-11-18T12:00:00Z',
      createdAt: '2026-11-18T10:00:00Z',
      contentData: data,
    });
  }

  // 2. Units
  for (const unit of SEED_UNITS) {
    const sub = SEED_SUBJECTS.find((s) => s.id === unit.subjectId);
    const data: UnitContentData = {
      subjectId: unit.subjectId,
      unitNumber: unit.unitNumber,
      orderNumber: unit.unitNumber,
      title: unit.title,
      titleAr: unit.titleAr,
      description: `Unit ${unit.unitNumber} core syllabus covering ${unit.title}.`,
    };
    const revId = `rev-${unit.id}`;
    content.push({
      id: unit.id,
      contentType: 'units',
      title: `Unit ${unit.unitNumber}: ${unit.title}`,
      titleAr: `الوحدة ${unit.unitNumber}: ${unit.titleAr}`,
      parentTitle: sub?.title ?? 'Baccalaureate CS',
      parentTitleAr: sub?.titleAr ?? 'بكالوريا علوم الحاسب',
      revisionStatus: 'Published',
      latestRevisionId: revId,
      isDeleted: false,
      updatedAt: '2026-11-20T09:30:00Z',
      summaryMeta: `${SEED_LESSONS.filter((l) => l.unitId === unit.id).length} lessons`,
      data,
    });
    revisions.set(revId, {
      revisionId: revId,
      contentType: 'units',
      contentId: unit.id,
      revisionNumber: 1,
      status: 'Published',
      reviewerFeedback: null,
      reviewedAt: '2026-11-20T11:00:00Z',
      createdAt: '2026-11-20T09:30:00Z',
      contentData: data,
    });
  }

  // 3. Lessons (+ seeded ChangesRequested & PendingReview examples)
  for (const lesson of SEED_LESSONS) {
    const unit = SEED_UNITS.find((u) => u.id === lesson.unitId);
    const videoRes = lesson.resources.find((r) => r.resourceType === 'video');
    const data: LessonContentData = {
      unitId: lesson.unitId,
      title: lesson.title,
      titleAr: lesson.titleAr,
      orderNumber: lesson.orderIndex,
      estimatedDuration: lesson.estimatedMinutes,
      textbookReference: lesson.textbookReference,
      content: lesson.contentMarkdown,
      youtubeUrl: videoRes?.url ?? '',
      glossaryTermIds: [...lesson.glossaryTermIds],
    };
    const revId = `rev-${lesson.id}`;
    content.push({
      id: lesson.id,
      contentType: 'lessons',
      title: lesson.title,
      titleAr: lesson.titleAr,
      parentTitle: unit ? `Unit ${unit.unitNumber}: ${unit.title}` : 'Curriculum',
      parentTitleAr: unit ? `الوحدة ${unit.unitNumber}: ${unit.titleAr}` : 'المنهج',
      revisionStatus: 'Published',
      latestRevisionId: revId,
      isDeleted: false,
      updatedAt: '2026-11-25T14:00:00Z',
      summaryMeta: `${lesson.estimatedMinutes} min`,
      data,
    });
    revisions.set(revId, {
      revisionId: revId,
      contentType: 'lessons',
      contentId: lesson.id,
      revisionNumber: 1,
      status: 'Published',
      reviewerFeedback: null,
      reviewedAt: '2026-11-25T16:00:00Z',
      createdAt: '2026-11-25T14:00:00Z',
      contentData: data,
    });
  }

  const lessonChangesRevId = 'rev-l-recursion-2';
  const lessonChangesData: LessonContentData = {
    unitId: 'unit-3',
    title: 'Recursion Base Cases & Call Stack',
    titleAr: 'الـ Recursion والـ Call Stack',
    orderNumber: 2,
    estimatedDuration: 25,
    textbookReference: 'Secondary 2 Part 1, p. 18',
    content:
      '## Base Case & Recursive Step\n\nEvery recursive function needs a stopping condition.\n\n```python\ndef fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\n```',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    glossaryTermIds: ['gl-var', 'gl-func'].filter((id) => SEED_GLOSSARY.some((g) => g.id === id)),
  };
  content.push({
    id: 'l-recursion-draft',
    contentType: 'lessons',
    title: lessonChangesData.title,
    titleAr: lessonChangesData.titleAr,
    parentTitle: 'Unit 3: Searching Algorithms & Complexity',
    parentTitleAr: 'الوحدة 3: خوارزميات البحث والـ Complexity',
    revisionStatus: 'ChangesRequested',
    latestRevisionId: lessonChangesRevId,
    isDeleted: false,
    updatedAt: '2026-12-08T11:20:00Z',
    summaryMeta: '25 min',
    data: lessonChangesData,
  });
  revisions.set(lessonChangesRevId, {
    revisionId: lessonChangesRevId,
    contentType: 'lessons',
    contentId: 'l-recursion-draft',
    revisionNumber: 2,
    status: 'ChangesRequested',
    reviewerFeedback:
      'Please add a step-by-step call stack trace table for fact(4) and link the Stack Overflow risk note before approval.',
    reviewerFeedbackAr:
      'يا ريت تضيف جدول تتبع خطوة بخطوة لـ fact(4) وتوضّح خطر الـ Stack Overflow قبل ما نعتمد الدرس.',
    reviewedAt: '2026-12-08T14:35:00Z',
    createdAt: '2026-12-08T11:20:00Z',
    contentData: lessonChangesData,
  });

  // 4. Resources (from lessons + 1 soft-deleted example)
  for (const lesson of SEED_LESSONS) {
    for (const res of lesson.resources) {
      const data: ResourceContentData = {
        lessonId: lesson.id,
        title: res.title,
        resourceType: res.resourceType,
        url: res.url,
      };
      const revId = `rev-${res.id}`;
      content.push({
        id: res.id,
        contentType: 'resources',
        title: res.title,
        parentTitle: lesson.title,
        revisionStatus: 'Published',
        latestRevisionId: revId,
        isDeleted: false,
        updatedAt: '2026-11-26T10:15:00Z',
        summaryMeta: res.resourceType,
        data,
      });
      revisions.set(revId, {
        revisionId: revId,
        contentType: 'resources',
        contentId: res.id,
        revisionNumber: 1,
        status: 'Published',
        reviewerFeedback: null,
        reviewedAt: '2026-11-26T12:00:00Z',
        createdAt: '2026-11-26T10:15:00Z',
        contentData: data,
      });
    }
  }
  const deletedResData: ResourceContentData = {
    lessonId: SEED_LESSONS[0]?.id ?? 'l-py-vars',
    title: 'Legacy Flowchart Slide Deck (2024)',
    resourceType: 'diagram',
    url: 'https://cdn.codebac.eg/assets/legacy-flow.png',
  };
  content.push({
    id: 'res-legacy-1',
    contentType: 'resources',
    title: deletedResData.title,
    parentTitle: SEED_LESSONS[0]?.title ?? 'Curriculum',
    revisionStatus: 'Deleted',
    latestRevisionId: 'rev-res-legacy-1',
    isDeleted: true,
    updatedAt: '2026-12-04T09:00:00Z',
    summaryMeta: 'diagram',
    data: deletedResData,
  });

  // 5. Summaries
  for (const lesson of SEED_LESSONS.slice(0, 4)) {
    const sumId = `sum-${lesson.id}`;
    const data: SummaryContentData = {
      scope: 'Lesson',
      lessonId: lesson.id,
      content: lesson.summaryMarkdown,
    };
    const revId = `rev-${sumId}`;
    content.push({
      id: sumId,
      contentType: 'summaries',
      title: `Summary: ${lesson.title}`,
      parentTitle: lesson.title,
      revisionStatus: 'Published',
      latestRevisionId: revId,
      isDeleted: false,
      updatedAt: '2026-11-27T11:00:00Z',
      summaryMeta: 'Lesson',
      data,
    });
    revisions.set(revId, {
      revisionId: revId,
      contentType: 'summaries',
      contentId: sumId,
      revisionNumber: 1,
      status: 'Published',
      reviewerFeedback: null,
      reviewedAt: '2026-11-27T12:00:00Z',
      createdAt: '2026-11-27T11:00:00Z',
      contentData: data,
    });
  }

  // 6. Exercises
  for (const ex of SEED_EXERCISES) {
    const lesson = SEED_LESSONS.find((l) => l.id === ex.lessonId);
    const data: ExerciseContentData = {
      lessonId: ex.lessonId,
      title: ex.title,
      difficulty: ex.difficulty,
      description: ex.statementMarkdown,
      starterCode: ex.starterCode,
      solutionCode: ex.solutionCode,
      testCases: [
        ...ex.visibleTestCases.map((tc) => ({
          id: tc.id,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          isHidden: false,
        })),
        {
          id: `${ex.id}-hidden-1`,
          input: 'edge_case',
          expectedOutput: 'OK',
          isHidden: true,
        },
      ],
      hints: [...ex.hints],
    };
    const revId = `rev-${ex.id}`;
    content.push({
      id: ex.id,
      contentType: 'exercises',
      title: ex.title,
      parentTitle: lesson?.title ?? 'Curriculum',
      revisionStatus: 'Published',
      latestRevisionId: revId,
      isDeleted: false,
      updatedAt: '2026-11-28T13:00:00Z',
      summaryMeta: ex.difficulty,
      data,
    });
    revisions.set(revId, {
      revisionId: revId,
      contentType: 'exercises',
      contentId: ex.id,
      revisionNumber: 1,
      status: 'Published',
      reviewerFeedback: null,
      reviewedAt: '2026-11-28T15:00:00Z',
      createdAt: '2026-11-28T13:00:00Z',
      contentData: data,
    });
  }

  // 7. Questions
  for (const q of SEED_QUESTIONS) {
    const data: QuestionContentData = {
      lessonId: q.lessonId,
      questionType: q.questionType,
      difficulty: q.difficulty,
      questionText: q.questionText,
      textbookReference: q.textbookReference,
      explanation: q.explanation,
      options: q.options.map((opt) => ({
        id: opt.id,
        optionText: opt.optionText,
        isCorrect: opt.id === q.correctOptionId,
      })),
    };
    const revId = `rev-${q.id}`;
    content.push({
      id: q.id,
      contentType: 'questions',
      title: q.questionText.replace(/`/g, '').slice(0, 72),
      parentTitle: q.lessonTitle,
      revisionStatus: 'Published',
      latestRevisionId: revId,
      isDeleted: false,
      updatedAt: '2026-11-29T09:00:00Z',
      summaryMeta: `${q.difficulty} · ${q.questionType}`,
      data,
    });
    revisions.set(revId, {
      revisionId: revId,
      contentType: 'questions',
      contentId: q.id,
      revisionNumber: 1,
      status: 'Published',
      reviewerFeedback: null,
      reviewedAt: '2026-11-29T10:00:00Z',
      createdAt: '2026-11-29T09:00:00Z',
      contentData: data,
    });
  }

  // Seed 1 pending review question
  const pendingQuestionData: QuestionContentData = {
    lessonId: 'l-loops-nested',
    questionType: 'MultipleChoice',
    difficulty: 'Medium',
    questionText: 'How many stars are printed by `for r in range(3): print("*" * (r + 1))`?',
    textbookReference: 'Secondary 1, p. 47',
    explanation: 'Iterations print 1 + 2 + 3 = 6 stars across three lines.',
    options: [
      { id: 'qp-a', optionText: '3 stars', isCorrect: false },
      { id: 'qp-b', optionText: '6 stars', isCorrect: true },
      { id: 'qp-c', optionText: '9 stars', isCorrect: false },
    ],
  };
  const pendingQuestionRevId = 'rev-q-pending-1';
  content.push({
    id: 'q-pending-1',
    contentType: 'questions',
    title: 'How many stars are printed by range(3) nested pattern?',
    titleAr: 'كام نجمة بتتطبع من loop بتاعة range(3) المتداخلة؟',
    parentTitle: 'Tracing Loops & Factorial Iteration',
    parentTitleAr: 'تتبع الـ Loops وتكرار الـ Factorial',
    revisionStatus: 'PendingReview',
    latestRevisionId: pendingQuestionRevId,
    isDeleted: false,
    updatedAt: '2026-12-09T09:40:00Z',
    summaryMeta: 'Medium · MultipleChoice',
    data: pendingQuestionData,
  });
  revisions.set(pendingQuestionRevId, {
    revisionId: pendingQuestionRevId,
    contentType: 'questions',
    contentId: 'q-pending-1',
    revisionNumber: 1,
    status: 'PendingReview',
    reviewerFeedback: null,
    reviewedAt: null,
    createdAt: '2026-12-09T09:40:00Z',
    contentData: pendingQuestionData,
  });

  // 8 & 9. Quizzes and Mock Exams
  for (const assess of SEED_ASSESSMENTS) {
    if (assess.kind === 'quiz') {
      const data: QuizContentData = {
        lessonId: assess.lessonId ?? SEED_LESSONS[0]?.id ?? 'l-py-vars',
        title: assess.title,
        maxAttempts: assess.maxAttempts,
        scorePolicy: assess.scorePolicy,
        questionIds: [...assess.questionIds],
      };
      const revId = `rev-${assess.id}`;
      content.push({
        id: assess.id,
        contentType: 'quizzes',
        title: assess.title,
        parentTitle: assess.lessonTitle ?? assess.unitTitle,
        revisionStatus: 'Published',
        latestRevisionId: revId,
        isDeleted: false,
        updatedAt: '2026-11-30T10:00:00Z',
        summaryMeta: `${assess.questionIds.length} Qs · ${assess.scorePolicy}`,
        data,
      });
      revisions.set(revId, {
        revisionId: revId,
        contentType: 'quizzes',
        contentId: assess.id,
        revisionNumber: 1,
        status: 'Published',
        reviewerFeedback: null,
        reviewedAt: '2026-11-30T12:00:00Z',
        createdAt: '2026-11-30T10:00:00Z',
        contentData: data,
      });
    } else {
      const data: MockExamContentData = {
        title: assess.title,
        durationMinutes: assess.durationMinutes ?? 30,
        maxAttempts: assess.maxAttempts,
        scorePolicy: assess.scorePolicy,
        questionIds: [...assess.questionIds],
      };
      const revId = `rev-${assess.id}`;
      content.push({
        id: assess.id,
        contentType: 'mock-exams',
        title: assess.title,
        parentTitle: assess.unitTitle,
        revisionStatus: 'Published',
        latestRevisionId: revId,
        isDeleted: false,
        updatedAt: '2026-12-01T10:00:00Z',
        summaryMeta: `${data.durationMinutes} min · ${assess.questionIds.length} Qs`,
        data,
      });
      revisions.set(revId, {
        revisionId: revId,
        contentType: 'mock-exams',
        contentId: assess.id,
        revisionNumber: 1,
        status: 'Published',
        reviewerFeedback: null,
        reviewedAt: '2026-12-01T12:00:00Z',
        createdAt: '2026-12-01T10:00:00Z',
        contentData: data,
      });
    }
  }

  // 10. Glossary
  for (const gl of SEED_GLOSSARY) {
    const data: GlossaryContentData = {
      termEn: gl.termEn,
      termAr: gl.termAr,
      definitionEn: gl.definitionEn,
      definitionAr: gl.definitionAr,
    };
    const revId = `rev-${gl.id}`;
    content.push({
      id: gl.id,
      contentType: 'glossary',
      title: `${gl.termEn} — ${gl.termAr}`,
      parentTitle: 'Bilingual Glossary',
      revisionStatus: 'Published',
      latestRevisionId: revId,
      isDeleted: false,
      updatedAt: '2026-11-22T08:00:00Z',
      summaryMeta: gl.termAr,
      data,
    });
    revisions.set(revId, {
      revisionId: revId,
      contentType: 'glossary',
      contentId: gl.id,
      revisionNumber: 1,
      status: 'Published',
      reviewerFeedback: null,
      reviewedAt: '2026-11-22T09:00:00Z',
      createdAt: '2026-11-22T08:00:00Z',
      contentData: data,
    });
  }

  // Seed Pending Revision for an existing Quiz update
  const pendingQuizRevId = 'rev-quiz-pending-2';
  const pendingQuizData: QuizContentData = {
    lessonId: 'l-binary-search',
    title: 'Binary Search Trace Mastery Quiz',
    maxAttempts: 3,
    scorePolicy: 'Highest',
    questionIds: ['q-5', 'q-6'],
  };
  content.push({
    id: 'quiz-pending-bs',
    contentType: 'quizzes',
    title: pendingQuizData.title,
    titleAr: 'Quiz إتقان تتبع الـ Binary Search',
    parentTitle: 'Binary Search & Logarithmic Time',
    parentTitleAr: 'الـ Binary Search وزمن الـ O(log n)',
    revisionStatus: 'PendingReview',
    latestRevisionId: pendingQuizRevId,
    isDeleted: false,
    updatedAt: '2026-12-09T10:15:00Z',
    summaryMeta: '2 Qs · Highest',
    data: pendingQuizData,
  });
  revisions.set(pendingQuizRevId, {
    revisionId: pendingQuizRevId,
    contentType: 'quizzes',
    contentId: 'quiz-pending-bs',
    revisionNumber: 1,
    status: 'PendingReview',
    reviewerFeedback: null,
    reviewedAt: null,
    createdAt: '2026-12-09T10:15:00Z',
    contentData: pendingQuizData,
  });

  const aiDrafts: AiDraftQuestionItem[] = [
    {
      id: 'draft-1',
      lessonId: 'l-py-cond',
      lessonTitle: 'Conditional Branching (if / elif / else)',
      difficulty: 'Medium',
      questionType: 'MultipleChoice',
      questionText:
        'Which value is printed when `score = 78` runs through an `if score >= 85 ... elif score >= 75` chain?',
      explanation: 'Since `78 >= 85` is False, Python evaluates `elif score >= 75`, which is True.',
      textbookReference: 'Secondary 1, p. 29',
      options: [
        { optionText: 'Excellent', isCorrect: false },
        { optionText: 'Very Good', isCorrect: true },
        { optionText: 'Pass', isCorrect: false },
      ],
      status: 'Draft',
      createdAt: '2026-12-09T08:20:00Z',
    },
    {
      id: 'draft-2',
      lessonId: 'l-sql-joins',
      lessonTitle: 'SQL Queries, INNER JOIN & HAVING',
      difficulty: 'Hard',
      questionType: 'TrueFalse',
      questionText:
        'True or False: The `HAVING` clause filters grouped rows after `GROUP BY` is computed.',
      explanation:
        '`WHERE` filters individual rows before grouping, whereas `HAVING` filters groups created by `GROUP BY`.',
      textbookReference: 'Secondary 2 Part 2, p. 41',
      options: [
        { optionText: 'True', isCorrect: true },
        { optionText: 'False', isCorrect: false },
      ],
      status: 'Draft',
      createdAt: '2026-12-09T08:22:00Z',
    },
  ];

  const auditLogs: AdminAuditLogItem[] = [
    {
      logId: 'log-106',
      actorId: '88888888-8888-4888-8888-888888888888',
      actorName: 'Tarek El-Masry',
      actorRole: 'Reviewer',
      action: 'REQUEST_CHANGES',
      entityType: 'lessons',
      entityId: 'l-recursion-draft',
      entityTitle: 'Recursion Base Cases & Call Stack',
      entityTitleAr: 'الـ Recursion والـ Call Stack',
      loggedAt: '2026-12-08T14:35:00Z',
    },
    {
      logId: 'log-105',
      actorId: '33333333-3333-4333-8333-333333333333',
      actorName: 'Hisham Mansour',
      actorRole: 'Admin',
      action: 'SUBMIT_REVISION',
      entityType: 'quizzes',
      entityId: 'quiz-pending-bs',
      entityTitle: 'Binary Search Trace Mastery Quiz',
      entityTitleAr: 'Quiz إتقان تتبع الـ Binary Search',
      loggedAt: '2026-12-09T10:15:00Z',
    },
    {
      logId: 'log-104',
      actorId: '33333333-3333-4333-8333-333333333333',
      actorName: 'Hisham Mansour',
      actorRole: 'Admin',
      action: 'SUBMIT_REVISION',
      entityType: 'questions',
      entityId: 'q-pending-1',
      entityTitle: 'Nested range(3) star count question',
      entityTitleAr: 'سؤال عدد النجوم في range(3)',
      loggedAt: '2026-12-09T09:40:00Z',
    },
    {
      logId: 'log-103',
      actorId: '33333333-3333-4333-8333-333333333333',
      actorName: 'Hisham Mansour',
      actorRole: 'Admin',
      action: 'SOFT_DELETE',
      entityType: 'resources',
      entityId: 'res-legacy-1',
      entityTitle: 'Legacy Flowchart Slide Deck (2024)',
      entityTitleAr: 'سلايدز الـ Flowchart القديمة (2024)',
      loggedAt: '2026-12-04T09:00:00Z',
    },
    {
      logId: 'log-102',
      actorId: '33333333-3333-4333-8333-333333333333',
      actorName: 'Hisham Mansour',
      actorRole: 'Admin',
      action: 'SUSPEND_USER',
      entityType: 'users',
      entityId: '55555555-5555-4555-8555-555555555555',
      entityTitle: 'Karim Nabil',
      loggedAt: '2026-12-03T16:12:00Z',
    },
    {
      logId: 'log-101',
      actorId: '33333333-3333-4333-8333-333333333333',
      actorName: 'Hisham Mansour',
      actorRole: 'Admin',
      action: 'ADD_AI_SOURCE',
      entityType: 'ai-sources',
      entityId: 'src-1',
      entityTitle: 'Egyptian Baccalaureate CS Textbook — Secondary 1',
      entityTitleAr: 'كتاب الوزارة علوم الحاسب — أولى ثانوي',
      loggedAt: '2026-12-01T09:00:00Z',
    },
  ];

  const aiSources: AiKnowledgeSourceItem[] = [
    {
      id: 'src-1',
      title: 'Egyptian Baccalaureate CS Textbook — Secondary 1',
      sourceType: 'Textbook',
      urlOrReference: 'MOE-BAC-CS-S1-2026.pdf',
      indexingStatus: 'Indexed',
      chunksCount: 148,
      updatedAt: '2026-12-01T09:00:00Z',
    },
    {
      id: 'src-2',
      title: 'Egyptian Baccalaureate CS Textbook — Secondary 2 (Part 1 & 2)',
      sourceType: 'Textbook',
      urlOrReference: 'MOE-BAC-CS-S2-2026.pdf',
      indexingStatus: 'Indexed',
      chunksCount: 214,
      updatedAt: '2026-12-02T11:30:00Z',
    },
    {
      id: 'src-3',
      title: 'Official Python & SQL Exam Rubric Guide 2026',
      sourceType: 'CurriculumGuide',
      urlOrReference: 'https://curriculum.moe.gov.eg/cs-bac-rubric-2026',
      indexingStatus: 'Indexing',
      chunksCount: 42,
      updatedAt: '2026-12-09T07:45:00Z',
    },
    {
      id: 'src-failed-1',
      title: 'Secondary 2 SQL Practice Booklet (2025 Draft)',
      sourceType: 'ApprovedNotes',
      urlOrReference: 'MOE-SQL-NOTES-2025.pdf',
      indexingStatus: 'Failed',
      chunksCount: 0,
      updatedAt: '2026-12-08T10:15:00Z',
    },
  ];

  return {
    content,
    revisions,
    aiDrafts,
    auditLogs,
    aiSources,
    seq: 200,
  };
}

export function getAdminStore(): AdminMockStore {
  if (!store) {
    store = createSeedStore();
  }
  return store;
}

export function resetMockAdminState(): void {
  store = null;
}

export function nextAdminId(prefix: string): string {
  const s = getAdminStore();
  s.seq += 1;
  return `${prefix}-${s.seq}`;
}

export function appendAuditLog(params: {
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  entityTitle?: string;
}): void {
  const s = getAdminStore();
  s.auditLogs.unshift({
    logId: nextAdminId('log'),
    actorId: params.actorId,
    actorName: params.actorName,
    actorRole: params.actorRole,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId,
    entityTitle: params.entityTitle,
    loggedAt: new Date().toISOString(),
  });
}

export function isValidAdminContentType(val: string): val is AdminContentType {
  return (ADMIN_CONTENT_TYPES as readonly string[]).includes(val);
}

export function resolveParentTitle(
  type: AdminContentType,
  data: AdminContentDataMap[AdminContentType],
  s: AdminMockStore,
): {
  title: string;
  titleAr?: string;
  parentTitle: string;
  parentTitleAr?: string;
  summaryMeta?: string;
} {
  const findItem = (targetType: AdminContentType, id?: string) =>
    s.content.find((item) => item.contentType === targetType && item.id === id);

  switch (type) {
    case 'subjects': {
      const d = data as SubjectContentData;
      return {
        title: d.title,
        titleAr: d.titleAr?.trim() || undefined,
        parentTitle: d.termLabel || 'Baccalaureate CS',
        parentTitleAr: d.termLabel || undefined,
      };
    }
    case 'units': {
      const d = data as UnitContentData;
      const parent = findItem('subjects', d.subjectId);
      return {
        title: `Unit ${d.unitNumber}: ${d.title}`,
        titleAr: d.titleAr?.trim() ? `الوحدة ${d.unitNumber}: ${d.titleAr.trim()}` : undefined,
        parentTitle: parent?.title || 'Subject',
        parentTitleAr: parent?.titleAr,
      };
    }
    case 'lessons': {
      const d = data as LessonContentData;
      const parent = findItem('units', d.unitId);
      return {
        title: d.title,
        titleAr: d.titleAr?.trim() || undefined,
        parentTitle: parent?.title || 'Unit',
        parentTitleAr: parent?.titleAr,
        summaryMeta: `${d.estimatedDuration} min`,
      };
    }
    case 'questions': {
      const d = data as QuestionContentData;
      const parent = findItem('lessons', d.lessonId);
      return {
        title: d.questionText.replace(/`/g, '').slice(0, 72),
        parentTitle: parent?.title || 'Lesson',
        parentTitleAr: parent?.titleAr,
        summaryMeta: `${d.difficulty} · ${d.questionType}`,
      };
    }
    case 'resources': {
      const d = data as ResourceContentData;
      const parent = findItem('lessons', d.lessonId);
      return {
        title: d.title,
        parentTitle: parent?.title || 'Lesson',
        parentTitleAr: parent?.titleAr,
        summaryMeta: d.resourceType,
      };
    }
    case 'summaries': {
      const d = data as SummaryContentData;
      const parent =
        d.scope === 'Lesson' ? findItem('lessons', d.lessonId) : findItem('units', d.unitId);
      const scopeTitle = parent?.title || (d.scope === 'Lesson' ? 'Lesson' : 'Unit');
      return {
        title: `Summary: ${scopeTitle}`,
        titleAr: parent?.titleAr ? `ملخص: ${parent.titleAr}` : undefined,
        parentTitle: scopeTitle,
        parentTitleAr: parent?.titleAr,
        summaryMeta: d.scope,
      };
    }
    case 'exercises': {
      const d = data as ExerciseContentData;
      const parent = findItem('lessons', d.lessonId);
      return {
        title: d.title,
        parentTitle: parent?.title || 'Lesson',
        parentTitleAr: parent?.titleAr,
        summaryMeta: d.difficulty,
      };
    }
    case 'quizzes': {
      const d = data as QuizContentData;
      const parent = findItem('lessons', d.lessonId);
      return {
        title: d.title,
        parentTitle: parent?.title || 'Lesson',
        parentTitleAr: parent?.titleAr,
        summaryMeta: `${d.questionIds.length} Qs · ${d.scorePolicy}`,
      };
    }
    case 'mock-exams': {
      const d = data as MockExamContentData;
      return {
        title: d.title,
        parentTitle: 'Timed Baccalaureate Mock',
        parentTitleAr: 'Mock Exam بكالوريا بوقت محدد',
        summaryMeta: `${d.durationMinutes} min · ${d.questionIds.length} Qs`,
      };
    }
    case 'glossary': {
      const d = data as GlossaryContentData;
      return {
        title: `${d.termEn} — ${d.termAr}`,
        parentTitle: 'Bilingual Glossary',
        parentTitleAr: 'القاموس ثنائي اللغة',
        summaryMeta: d.termAr,
      };
    }
  }
}

export function toAdminListItem(item: StoredAdminContent): AdminContentListItem {
  const latestRev = item.latestRevisionId
    ? getAdminStore().revisions.get(item.latestRevisionId)
    : undefined;
  return {
    id: item.id,
    contentType: item.contentType,
    title: item.title,
    titleAr: item.titleAr,
    parentTitle: item.parentTitle,
    parentTitleAr: item.parentTitleAr,
    revisionStatus: item.isDeleted ? 'Deleted' : item.revisionStatus,
    latestRevisionId: item.latestRevisionId,
    isDeleted: item.isDeleted,
    updatedAt: item.updatedAt,
    summaryMeta: item.summaryMeta,
    reviewerFeedback: latestRev?.reviewerFeedback ?? null,
    reviewerFeedbackAr: latestRev?.reviewerFeedbackAr ?? null,
  };
}

export function toAdminRecord(item: StoredAdminContent): AdminContentRecord {
  return {
    id: item.id,
    contentType: item.contentType,
    latestRevisionId: item.latestRevisionId,
    revisionStatus: item.isDeleted ? 'Deleted' : item.revisionStatus,
    isDeleted: item.isDeleted,
    updatedAt: item.updatedAt,
    data: item.data,
  };
}
