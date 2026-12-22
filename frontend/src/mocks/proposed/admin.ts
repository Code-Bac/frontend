import { http, HttpResponse } from 'msw';
import {
  ADMIN_CONTENT_TYPES,
  type AiDraftQuestionItem,
  type AiKnowledgeSourceItem,
  type AiSourceType,
  type GenerateAiDraftsPayload,
  type LessonContentData,
  type QuestionContentData,
  type SubjectContentData,
  type UnitContentData,
} from '../../features/admin/types';
import {
  appendAuditLog,
  getAdminStore,
  isValidAdminContentType,
  nextAdminId,
  resolveParentTitle,
  toAdminListItem,
  toAdminRecord,
} from '../data/adminData';
import {
  getCommunityPostsStore,
  getMockFailFlags,
  SEED_GLOSSARY,
  SEED_LESSONS,
} from '../data/studentData';
import { requireAdmin } from '../handlers/admin';
import { getMockAccounts } from '../handlers/auth';

export const adminProposedHandlers = [
  // Gap #3: Admin Dashboard summary counts + pipeline breakdown
  http.get('*/api/v1/admin/dashboard', ({ request }) => {
    const { error } = requireAdmin(request);
    if (error) return error;

    const accounts = getMockAccounts();
    const s = getAdminStore();
    const posts = getCommunityPostsStore();

    const studentsCount = accounts.filter((a) => a.role === 'Student').length;
    const parentsCount = accounts.filter((a) => a.role === 'Parent').length;
    const pendingRevisionsCount = s.content.filter(
      (c) => !c.isDeleted && c.revisionStatus === 'PendingReview',
    ).length;
    const changesRequestedCount = s.content.filter(
      (c) => !c.isDeleted && c.revisionStatus === 'ChangesRequested',
    ).length;
    const publishedContentCount = s.content.filter(
      (c) => !c.isDeleted && c.revisionStatus === 'Published',
    ).length;

    const pipelineByType = ADMIN_CONTENT_TYPES.map((type) => {
      const ofType = s.content.filter((c) => c.contentType === type && !c.isDeleted);
      return {
        type,
        published: ofType.filter((c) => c.revisionStatus === 'Published').length,
        pending: ofType.filter((c) => c.revisionStatus === 'PendingReview').length,
        changesRequested: ofType.filter((c) => c.revisionStatus === 'ChangesRequested').length,
      };
    });

    const recentRevisions = s.content
      .filter(
        (c) =>
          !c.isDeleted &&
          (c.revisionStatus === 'ChangesRequested' || c.revisionStatus === 'PendingReview'),
      )
      .slice(0, 5)
      .map(toAdminListItem);

    return HttpResponse.json(
      {
        studentsCount,
        parentsCount,
        pendingRevisionsCount,
        communityPostsCount: posts.length,
        changesRequestedCount,
        publishedContentCount,
        pipelineByType,
        recentRevisions,
      },
      { status: 200 },
    );
  }),

  // Reference options for A4/A5/A6 pickers
  http.get('*/api/v1/admin/references', ({ request }) => {
    const { error } = requireAdmin(request);
    if (error) return error;

    const s = getAdminStore();
    const subjects = s.content
      .filter((c) => c.contentType === 'subjects' && !c.isDeleted)
      .map((c) => {
        const d = c.data as SubjectContentData;
        return { id: c.id, title: d.title, titleAr: d.titleAr };
      });
    const units = s.content
      .filter((c) => c.contentType === 'units' && !c.isDeleted)
      .map((c) => {
        const d = c.data as UnitContentData;
        return {
          id: c.id,
          subjectId: d.subjectId,
          unitNumber: d.unitNumber,
          title: d.title,
          titleAr: d.titleAr,
        };
      });
    const lessons = s.content
      .filter((c) => c.contentType === 'lessons' && !c.isDeleted)
      .map((c) => {
        const d = c.data as LessonContentData;
        return {
          id: c.id,
          unitId: d.unitId,
          orderIndex: d.orderNumber,
          title: d.title,
          titleAr: d.titleAr,
        };
      });
    const questions = s.content
      .filter((c) => c.contentType === 'questions' && !c.isDeleted)
      .map((c) => {
        const d = c.data as QuestionContentData;
        return {
          id: c.id,
          lessonId: d.lessonId,
          lessonTitle: c.parentTitle,
          questionText: d.questionText,
          difficulty: d.difficulty,
        };
      });
    const glossaryFromStore = s.content
      .filter((c) => c.contentType === 'glossary' && !c.isDeleted)
      .map((c) => {
        const d = c.data as {
          termEn: string;
          termAr: string;
          definitionEn: string;
          definitionAr: string;
        };
        return { id: c.id, ...d };
      });

    return HttpResponse.json(
      {
        subjects,
        units,
        lessons,
        questions,
        glossaryTerms: glossaryFromStore.length > 0 ? glossaryFromStore : SEED_GLOSSARY,
      },
      { status: 200 },
    );
  }),

  // Gap #12.5: Single-item fetch for Admin Edit forms
  http.get('*/api/v1/admin/content/:type/:id', ({ request, params }) => {
    const { error } = requireAdmin(request);
    if (error) return error;

    const rawType = String(params.type);
    const id = String(params.id);
    if (!isValidAdminContentType(rawType)) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Unknown content type.' },
        { status: 404 },
      );
    }

    const item = getAdminStore().content.find((c) => c.contentType === rawType && c.id === id);
    if (!item) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Content item not found.' },
        { status: 404 },
      );
    }

    return HttpResponse.json(toAdminRecord(item), { status: 200 });
  }),

  // Gap #6: Revision feedback & JSON snapshot
  http.get('*/api/v1/admin/revisions/:revisionId', ({ request, params }) => {
    const { error } = requireAdmin(request);
    if (error) return error;

    const rev = getAdminStore().revisions.get(String(params.revisionId));
    if (!rev) {
      return HttpResponse.json(
        { status: 404, code: 'REVISION_NOT_PENDING', detail: 'Revision not found.' },
        { status: 404 },
      );
    }

    return HttpResponse.json(rev, { status: 200 });
  }),

  // Gap #5: Community listing for Admin moderation
  http.get('*/api/v1/admin/community/posts', ({ request }) => {
    const { error } = requireAdmin(request);
    if (error) return error;

    const url = new URL(request.url);
    const lessonId = (url.searchParams.get('lessonId') || '').trim();
    const resolution = (url.searchParams.get('resolution') || '').trim();
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') || 10));

    let items = getCommunityPostsStore().map((p) => {
      const lessonMeta = p.lessonId ? SEED_LESSONS.find((l) => l.id === p.lessonId) : undefined;
      return {
        id: p.id,
        title: p.title,
        content: p.content,
        lessonId: p.lessonId,
        lessonTitle: p.lessonTitle,
        lessonTitleAr: lessonMeta?.titleAr ?? null,
        authorId: p.authorId,
        authorName: p.authorName,
        authorAvatarKey: p.authorAvatarKey,
        createdAt: p.createdAt,
        answerCount: p.answers.length,
        hasBestAnswer: Boolean(p.bestAnswerId),
        answers: p.answers.map((a) => ({
          id: a.id,
          authorName: a.authorName,
          authorAvatarKey: a.authorAvatarKey,
          content: a.content,
          isBestAnswer: a.isBestAnswer,
          createdAt: a.createdAt,
        })),
      };
    });

    if (lessonId && lessonId !== 'All') {
      items = items.filter((p) => p.lessonId === lessonId);
    }
    if (resolution === 'unanswered') {
      items = items.filter((p) => p.answerCount === 0);
    } else if (resolution === 'resolved') {
      items = items.filter((p) => p.hasBestAnswer);
    }
    if (search) {
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.content.toLowerCase().includes(search) ||
          p.authorName.toLowerCase().includes(search) ||
          p.answers.some((a) => a.content.toLowerCase().includes(search)),
      );
    }

    const start = (page - 1) * pageSize;
    return HttpResponse.json(
      {
        items: items.slice(start, start + pageSize),
        page,
        pageSize,
        totalCount: items.length,
      },
      { status: 200 },
    );
  }),

  // Gap #7: AI Knowledge Sources management
  http.get('*/api/v1/admin/ai-sources', ({ request }) => {
    const { error } = requireAdmin(request);
    if (error) return error;

    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') || 10));

    const items = getAdminStore().aiSources;
    const start = (page - 1) * pageSize;
    return HttpResponse.json(
      {
        items: items.slice(start, start + pageSize),
        page,
        pageSize,
        totalCount: items.length,
      },
      { status: 200 },
    );
  }),

  http.post('*/api/v1/admin/ai-sources', async ({ request }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const body = (await request.json()) as {
      title?: string;
      sourceType?: AiSourceType;
      urlOrReference?: string;
    };
    const title = (body.title || '').trim();
    const urlOrReference = (body.urlOrReference || '').trim();
    if (!title || !urlOrReference) {
      return HttpResponse.json(
        {
          status: 422,
          code: 'VALIDATION_FAILED',
          detail: 'Source title and reference URL/file are required.',
        },
        { status: 422 },
      );
    }

    const created: AiKnowledgeSourceItem = {
      id: nextAdminId('src'),
      title,
      sourceType: body.sourceType || 'Textbook',
      urlOrReference,
      indexingStatus: 'Pending',
      chunksCount: 0,
      updatedAt: new Date().toISOString(),
    };

    getAdminStore().aiSources.unshift(created);
    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'ADD_AI_SOURCE',
      entityType: 'ai-sources',
      entityId: created.id,
      entityTitle: created.title,
    });

    return HttpResponse.json(created, { status: 201 });
  }),

  http.delete('*/api/v1/admin/ai-sources/:sourceId', ({ request, params }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const s = getAdminStore();
    const sourceId = String(params.sourceId);
    const idx = s.aiSources.findIndex((item) => item.id === sourceId);
    if (idx === -1) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'AI source not found.' },
        { status: 404 },
      );
    }

    const [removed] = s.aiSources.splice(idx, 1);
    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'DELETE_AI_SOURCE',
      entityType: 'ai-sources',
      entityId: sourceId,
      entityTitle: removed?.title,
    });

    return new HttpResponse(null, { status: 204 });
  }),

  // Gap #12.12: Admin AI Draft Questions
  http.get('*/api/v1/admin/ai-questions', ({ request }) => {
    const { error } = requireAdmin(request);
    if (error) return error;
    return HttpResponse.json(getAdminStore().aiDrafts, { status: 200 });
  }),

  http.post('*/api/v1/admin/ai-questions/generate', async ({ request }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const flags = getMockFailFlags();
    if (flags.aiUnavailable) {
      return HttpResponse.json(
        { status: 503, code: 'AI_UNAVAILABLE', detail: 'The AI service is currently busy.' },
        { status: 503 },
      );
    }
    if (flags.aiRateLimited) {
      return HttpResponse.json(
        { status: 429, code: 'AI_RATE_LIMITED', detail: 'AI rate limit reached.' },
        { status: 429, headers: { 'Retry-After': '10' } },
      );
    }

    const body = (await request.json()) as GenerateAiDraftsPayload;
    const s = getAdminStore();
    const lesson = s.content.find((c) => c.contentType === 'lessons' && c.id === body.lessonId);
    const lessonTitle = lesson?.title || 'Baccalaureate Python Lesson';
    const count = Math.min(10, Math.max(1, Number(body.count) || 2));
    const focus = (body.focusTopic || '').trim();

    const created: AiDraftQuestionItem[] = Array.from({ length: count }, (_, idx) => ({
      id: nextAdminId('draft'),
      lessonId: body.lessonId,
      lessonTitle,
      difficulty: body.difficulty || 'Medium',
      questionType: idx % 2 === 1 ? 'TrueFalse' : 'MultipleChoice',
      questionText: focus
        ? `(${lessonTitle} — ${focus}) Practice question #${idx + 1}: Which statement accurately describes expected execution behavior?`
        : `(${lessonTitle}) AI Draft #${idx + 1}: What is the expected output according to the Baccalaureate Python trace rules?`,
      explanation: `Grounded in ${lessonTitle}: trace variable updates step by step before final output.`,
      textbookReference: 'Baccalaureate Curriculum Reference',
      options:
        idx % 2 === 1
          ? [
              { optionText: 'True', isCorrect: true },
              { optionText: 'False', isCorrect: false },
            ]
          : [
              { optionText: 'Option A (Trace matches specification)', isCorrect: true },
              { optionText: 'Option B (Off-by-one boundary)', isCorrect: false },
              { optionText: 'Option C (Type mismatch error)', isCorrect: false },
            ],
      status: 'Draft',
      createdAt: new Date().toISOString(),
    }));

    s.aiDrafts = [...created, ...s.aiDrafts];
    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'GENERATE_AI_DRAFTS',
      entityType: 'questions',
      entityId: body.lessonId,
      entityTitle: `${count} drafts for ${lessonTitle}`,
    });

    return HttpResponse.json(created, { status: 201 });
  }),

  http.post('*/api/v1/admin/ai-questions/:draftId/submit', async ({ request, params }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const s = getAdminStore();
    const draft = s.aiDrafts.find((d) => d.id === String(params.draftId));
    if (!draft) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Draft not found.' },
        { status: 404 },
      );
    }

    const patch = (await request.json().catch(() => ({}))) as Partial<AiDraftQuestionItem>;
    const questionText =
      patch.questionText !== undefined ? patch.questionText.trim() : draft.questionText;
    const explanation =
      patch.explanation !== undefined ? patch.explanation.trim() : draft.explanation;
    const textbookReference =
      patch.textbookReference !== undefined
        ? patch.textbookReference.trim()
        : draft.textbookReference;
    const options = patch.options !== undefined ? patch.options : draft.options;

    const validOpts = options.filter((o) => o.optionText.trim().length > 0);
    if (
      !questionText ||
      validOpts.length < 2 ||
      validOpts.filter((o) => o.isCorrect).length !== 1
    ) {
      return HttpResponse.json(
        {
          status: 422,
          code: 'VALIDATION_FAILED',
          detail: 'Question prompt and at least 2 options with 1 correct answer are required.',
        },
        { status: 422 },
      );
    }

    draft.questionText = questionText;
    draft.explanation = explanation;
    draft.textbookReference = textbookReference;
    draft.options = validOpts;

    const contentId = nextAdminId('q-ai');
    const revisionId = nextAdminId('rev');
    const now = new Date().toISOString();
    const qData: QuestionContentData = {
      lessonId: draft.lessonId,
      questionType: draft.questionType,
      difficulty: draft.difficulty,
      questionText: draft.questionText,
      textbookReference: draft.textbookReference,
      explanation: draft.explanation,
      options: draft.options.map((opt, idx) => ({
        id: `${contentId}-opt-${idx + 1}`,
        optionText: opt.optionText,
        isCorrect: opt.isCorrect,
      })),
    };
    const meta = resolveParentTitle('questions', qData, s);

    s.content.unshift({
      id: contentId,
      contentType: 'questions',
      title: meta.title,
      parentTitle: meta.parentTitle,
      revisionStatus: 'PendingReview',
      latestRevisionId: revisionId,
      isDeleted: false,
      updatedAt: now,
      summaryMeta: meta.summaryMeta,
      data: qData,
    });
    s.revisions.set(revisionId, {
      revisionId,
      contentType: 'questions',
      contentId,
      revisionNumber: 1,
      status: 'PendingReview',
      reviewerFeedback: null,
      reviewedAt: null,
      createdAt: now,
      contentData: qData,
    });

    draft.status = 'Submitted';
    draft.submittedRevisionId = revisionId;

    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'SUBMIT_AI_QUESTION',
      entityType: 'questions',
      entityId: contentId,
      entityTitle: meta.title,
    });

    return HttpResponse.json(
      {
        draft,
        revision: {
          contentId,
          revisionId,
          status: 'PendingReview',
          revisionNumber: 1,
        },
      },
      { status: 201 },
    );
  }),

  http.delete('*/api/v1/admin/ai-questions/:draftId', ({ request, params }) => {
    const { error } = requireAdmin(request);
    if (error) return error;

    const s = getAdminStore();
    s.aiDrafts = s.aiDrafts.filter((d) => d.id !== String(params.draftId));
    return new HttpResponse(null, { status: 204 });
  }),
];
