import { http, HttpResponse } from 'msw';
import type { GlobalSearchResponse, QuestionBankCheckResponse } from '../../features/student/types';
import { adminProposedHandlers } from './admin';
import { notificationsProposedHandlers } from './notifications';
import { parentProposedHandlers } from './parent';
import {
  computeLessonStatusForStore,
  getCommunityPostsStore,
  getOrCreateStudentStore,
  getScopedSeedCatalog,
  SEED_QUESTIONS,
  toQuestionBankItem,
} from '../data/studentData';
import { getMockAccountFromRequest } from '../handlers/auth';

function requireStudent(request: Request) {
  const account = getMockAccountFromRequest(request);
  if (!account) {
    return {
      error: HttpResponse.json(
        { status: 401, code: 'INVALID_CREDENTIALS', detail: 'Authentication required.' },
        { status: 401 },
      ),
    } as const;
  }
  if (account.role !== 'Student') {
    return {
      error: HttpResponse.json(
        { status: 403, code: 'FORBIDDEN', detail: 'Student access required.' },
        { status: 403 },
      ),
    } as const;
  }
  return { account } as const;
}

export const proposedHandlers = [
  // Gap #1: Question Bank listing + self-check
  http.get('*/api/v1/questions', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const catalog = getScopedSeedCatalog(account.grade);

    const url = new URL(request.url);
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const unitId = url.searchParams.get('unitId');
    const lessonId = url.searchParams.get('lessonId');
    const difficulty = url.searchParams.get('difficulty');
    const type = url.searchParams.get('type');
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') || 10));

    let items = catalog.questions;
    if (unitId) items = items.filter((q) => q.unitId === unitId);
    if (lessonId) items = items.filter((q) => q.lessonId === lessonId);
    if (difficulty) items = items.filter((q) => q.difficulty === difficulty);
    if (type) items = items.filter((q) => q.questionType === type);
    if (search) {
      items = items.filter(
        (q) =>
          q.questionText.toLowerCase().includes(search) ||
          q.lessonTitle.toLowerCase().includes(search) ||
          q.topicTitle.toLowerCase().includes(search),
      );
    }

    const start = (page - 1) * pageSize;
    return HttpResponse.json(
      {
        items: items.slice(start, start + pageSize).map(toQuestionBankItem),
        page,
        pageSize,
        totalCount: items.length,
      },
      { status: 200 },
    );
  }),

  http.post('*/api/v1/questions/:questionId/check', async ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const catalog = getScopedSeedCatalog(account.grade);

    const question = SEED_QUESTIONS.find((q) => q.id === String(params.questionId));
    if (!question) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Question not found.' },
        { status: 404 },
      );
    }
    if (!catalog.questionIds.has(question.id)) {
      return HttpResponse.json(
        { status: 403, code: 'FORBIDDEN', detail: 'This question belongs to another grade.' },
        { status: 403 },
      );
    }
    const body = (await request.json()) as { selectedOptionId?: string };
    const selectedOptionId = body.selectedOptionId || '';
    const res: QuestionBankCheckResponse = {
      questionId: question.id,
      selectedOptionId,
      correct: selectedOptionId === question.correctOptionId,
      correctOptionId: question.correctOptionId,
      explanation: question.explanation,
    };
    return HttpResponse.json(res, { status: 200 });
  }),

  // Gap #2: Global Search across lessons, glossary terms, and exercises
  http.get('*/api/v1/search', ({ request }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;
    const store = getOrCreateStudentStore(account.id);
    const catalog = getScopedSeedCatalog(account.grade);

    const url = new URL(request.url);
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();
    const limit = Math.max(1, Number(url.searchParams.get('limit') || 5));

    if (!q) {
      return HttpResponse.json(
        { lessons: [], glossary: [], exercises: [] } satisfies GlobalSearchResponse,
        { status: 200 },
      );
    }

    const lessons = catalog.lessons
      .filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.titleAr.toLowerCase().includes(q) ||
          l.contentMarkdown.toLowerCase().includes(q),
      )
      .slice(0, limit)
      .map((l) => {
        const u = catalog.units.find((unit) => unit.id === l.unitId)!;
        const sub = catalog.subjects.find((s) => s.id === u.subjectId)!;
        return {
          id: l.id,
          title: l.title,
          unitId: u.id,
          unitTitle: `Unit ${u.unitNumber}: ${u.title}`,
          subjectTitle: sub.title,
          status: computeLessonStatusForStore(l.id, store).status,
        };
      });

    const glossary = catalog.glossary
      .filter(
        (g) =>
          g.termEn.toLowerCase().includes(q) ||
          g.termAr.toLowerCase().includes(q) ||
          g.definitionEn.toLowerCase().includes(q) ||
          g.definitionAr.toLowerCase().includes(q),
      )
      .slice(0, limit)
      .map((g) => {
        const matchedLesson = catalog.lessons.find((l) => l.glossaryTermIds.includes(g.id));
        return {
          ...g,
          lessonId: matchedLesson?.id ?? null,
        };
      });

    const exercises = catalog.exercises
      .filter(
        (e) => e.title.toLowerCase().includes(q) || e.statementMarkdown.toLowerCase().includes(q),
      )
      .slice(0, limit)
      .map((e) => {
        const l = catalog.lessons.find((lesson) => lesson.id === e.lessonId)!;
        return {
          id: e.id,
          title: e.title,
          lessonId: l.id,
          lessonTitle: l.title,
          difficulty: e.difficulty,
          status: store.exerciseState[e.id]?.status ?? 'NotStarted',
        };
      });

    return HttpResponse.json({ lessons, glossary, exercises } satisfies GlobalSearchResponse, {
      status: 200,
    });
  }),

  // Gap #4: Mark Best Answer (post author only; enforces single best answer)
  http.post('*/api/v1/community/posts/:postId/answers/:answerId/best', ({ request, params }) => {
    const { account, error } = requireStudent(request);
    if (error) return error;

    const post = getCommunityPostsStore().find((p) => p.id === String(params.postId));
    if (!post) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Post not found.' },
        { status: 404 },
      );
    }
    if (post.authorId !== account.id) {
      return HttpResponse.json(
        {
          status: 403,
          code: 'FORBIDDEN',
          detail: 'Only the post author can mark the best answer.',
        },
        { status: 403 },
      );
    }

    const targetId = String(params.answerId);
    const exists = post.answers.some((a) => a.id === targetId);
    if (!exists) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Answer not found.' },
        { status: 404 },
      );
    }

    post.bestAnswerId = targetId;
    post.answers.forEach((a) => {
      a.isBestAnswer = a.id === targetId;
    });

    return HttpResponse.json(
      {
        postId: post.id,
        bestAnswerId: targetId,
        updatedAt: new Date().toISOString(),
      },
      { status: 200 },
    );
  }),
  ...adminProposedHandlers,
  ...parentProposedHandlers,
  ...notificationsProposedHandlers,
];
