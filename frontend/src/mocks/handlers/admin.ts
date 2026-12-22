import { http, HttpResponse } from 'msw';
import type {
  AdminContentDataMap,
  AdminContentType,
  AdminUserItem,
  CreateReviewerPayload,
  LessonContentData,
  MockExamContentData,
  QuestionContentData,
  QuizContentData,
  ResourceContentData,
  SummaryContentData,
} from '../../features/admin/types';
import { getSafeYoutubeEmbedUrl } from '../../lib/utils/format';
import { isStrongPassword } from '../../lib/validation/password';
import {
  appendAuditLog,
  getAdminStore,
  isValidAdminContentType,
  nextAdminId,
  resolveParentTitle,
  toAdminListItem,
} from '../data/adminData';
import { getCommunityPostsStore } from '../data/studentData';
import type { MockAccount } from '../data/users';
import { getMockAccountFromRequest, getMockAccounts, updateMockAccount } from './auth';

export function requireAdmin(request: Request) {
  const account = getMockAccountFromRequest(request);
  if (!account) {
    return {
      error: HttpResponse.json(
        { status: 401, code: 'INVALID_CREDENTIALS', detail: 'Authentication required.' },
        { status: 401 },
      ),
    } as const;
  }
  if (account.role !== 'Admin') {
    return {
      error: HttpResponse.json(
        { status: 403, code: 'FORBIDDEN', detail: 'Admin access required.' },
        { status: 403 },
      ),
    } as const;
  }
  return { account } as const;
}

function toAdminUser(acc: MockAccount): AdminUserItem {
  const accountStatus = acc.accountStatus ?? (acc.isActive ? 'Active' : 'Suspended');
  return {
    id: acc.id,
    fullName: acc.fullName,
    email: acc.email,
    role: acc.role,
    emailVerified: acc.emailVerified,
    isActive: acc.isActive,
    accountStatus,
    avatarKey: acc.avatarKey,
    createdAt: acc.createdAt ?? '2026-10-15T10:00:00Z',
  };
}

function validateContentPayload(
  type: AdminContentType,
  body: AdminContentDataMap[AdminContentType],
): Record<string, string[]> | null {
  const errors: Record<string, string[]> = {};
  const b = body as unknown as Record<string, unknown>;
  const reqStr = (field: string, label: string) => {
    const val = b[field];
    if (typeof val !== 'string' || !val.trim()) {
      errors[field] = [`${label} is required.`];
    }
  };

  switch (type) {
    case 'subjects':
      reqStr('title', 'Subject title');
      reqStr('description', 'Description');
      break;
    case 'units':
      reqStr('subjectId', 'Subject');
      reqStr('title', 'Unit title');
      break;
    case 'lessons': {
      reqStr('unitId', 'Unit');
      reqStr('title', 'Lesson title');
      reqStr('content', 'Lesson content');
      const l = body as LessonContentData;
      if (l.youtubeUrl && l.youtubeUrl.trim() && !getSafeYoutubeEmbedUrl(l.youtubeUrl.trim())) {
        errors.youtubeUrl = ['YouTube URL must be a valid https:// YouTube URL.'];
      }
      break;
    }
    case 'questions': {
      reqStr('lessonId', 'Lesson');
      reqStr('questionText', 'Question text');
      const q = body as QuestionContentData;
      const validOpts = (q.options || []).filter((o) => o.optionText.trim().length > 0);
      if (validOpts.length < 2) {
        errors.options = ['At least 2 non-empty options are required.'];
      } else if (validOpts.filter((o) => o.isCorrect).length !== 1) {
        errors.options = ['Exactly one option must be marked as correct.'];
      }
      break;
    }
    case 'resources': {
      reqStr('lessonId', 'Lesson');
      reqStr('title', 'Resource title');
      reqStr('url', 'Resource URL');
      const r = body as ResourceContentData;
      if (r.url && r.url.trim()) {
        if (r.resourceType === 'video' && !getSafeYoutubeEmbedUrl(r.url.trim())) {
          errors.url = ['Video resource must use a valid https:// YouTube URL.'];
        } else {
          try {
            const parsed = new URL(r.url.trim());
            if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
              errors.url = ['Resource URL must start with http:// or https://.'];
            }
          } catch {
            errors.url = ['Resource URL is invalid.'];
          }
        }
      }
      break;
    }
    case 'summaries': {
      const sum = body as SummaryContentData;
      if (sum.scope === 'Lesson') reqStr('lessonId', 'Lesson');
      else reqStr('unitId', 'Unit');
      reqStr('content', 'Summary content');
      break;
    }
    case 'exercises':
      reqStr('lessonId', 'Lesson');
      reqStr('title', 'Exercise title');
      reqStr('description', 'Description');
      reqStr('starterCode', 'Starter code');
      break;
    case 'quizzes': {
      reqStr('lessonId', 'Lesson');
      reqStr('title', 'Quiz title');
      const qz = body as QuizContentData;
      if (!qz.questionIds || qz.questionIds.length === 0) {
        errors.questionIds = ['Select at least one question.'];
      }
      break;
    }
    case 'mock-exams': {
      reqStr('title', 'Mock exam title');
      const me = body as MockExamContentData;
      if (!me.questionIds || me.questionIds.length === 0) {
        errors.questionIds = ['Select at least one question.'];
      }
      break;
    }
    case 'glossary':
      reqStr('termEn', 'English term');
      reqStr('termAr', 'Arabic term');
      reqStr('definitionEn', 'English definition');
      reqStr('definitionAr', 'Arabic definition');
      break;
  }

  return Object.keys(errors).length > 0 ? errors : null;
}

export const adminHandlers = [
  // A2: Users list
  http.get('*/api/v1/admin/users', ({ request }) => {
    const { error } = requireAdmin(request);
    if (error) return error;

    const url = new URL(request.url);
    const role = (url.searchParams.get('role') || '').trim();
    const accountStatus = (url.searchParams.get('accountStatus') || '').trim();
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') || 10));

    let items = getMockAccounts().map(toAdminUser);
    if (role && role !== 'All') {
      items = items.filter((u) => u.role === role);
    }
    if (accountStatus && accountStatus !== 'All') {
      items = items.filter((u) => u.accountStatus === accountStatus);
    }
    if (search) {
      items = items.filter(
        (u) => u.fullName.toLowerCase().includes(search) || u.email.toLowerCase().includes(search),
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

  // A2: Suspend / Ban / Reactivate / Promote
  http.post('*/api/v1/admin/users/:userId/suspend', ({ request, params }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const userId = String(params.userId);
    if (actor.id === userId) {
      return HttpResponse.json(
        {
          status: 409,
          code: 'SELF_ACTION_NOT_ALLOWED',
          detail: 'Admins cannot suspend or ban their own account.',
        },
        { status: 409 },
      );
    }

    const updated = updateMockAccount(userId, (acc) => {
      acc.isActive = false;
      acc.accountStatus = 'Suspended';
    });
    if (!updated) {
      return HttpResponse.json(
        { status: 404, code: 'UNKNOWN_ERROR', detail: 'User not found.' },
        { status: 404 },
      );
    }

    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'SUSPEND_USER',
      entityType: 'users',
      entityId: updated.id,
      entityTitle: updated.fullName,
    });
    return HttpResponse.json(toAdminUser(updated), { status: 200 });
  }),

  http.post('*/api/v1/admin/users/:userId/ban', ({ request, params }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const userId = String(params.userId);
    if (actor.id === userId) {
      return HttpResponse.json(
        {
          status: 409,
          code: 'SELF_ACTION_NOT_ALLOWED',
          detail: 'Admins cannot suspend or ban their own account.',
        },
        { status: 409 },
      );
    }

    const updated = updateMockAccount(userId, (acc) => {
      acc.isActive = false;
      acc.accountStatus = 'Banned';
    });
    if (!updated) {
      return HttpResponse.json(
        { status: 404, code: 'UNKNOWN_ERROR', detail: 'User not found.' },
        { status: 404 },
      );
    }

    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'BAN_USER',
      entityType: 'users',
      entityId: updated.id,
      entityTitle: updated.fullName,
    });
    return HttpResponse.json(toAdminUser(updated), { status: 200 });
  }),

  http.post('*/api/v1/admin/users/:userId/reactivate', ({ request, params }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const userId = String(params.userId);
    const updated = updateMockAccount(userId, (acc) => {
      acc.isActive = true;
      acc.accountStatus = 'Active';
    });
    if (!updated) {
      return HttpResponse.json(
        { status: 404, code: 'UNKNOWN_ERROR', detail: 'User not found.' },
        { status: 404 },
      );
    }

    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'REACTIVATE_USER',
      entityType: 'users',
      entityId: updated.id,
      entityTitle: updated.fullName,
    });
    return HttpResponse.json(toAdminUser(updated), { status: 200 });
  }),

  http.post('*/api/v1/admin/users/:userId/promote-reviewer', ({ request, params }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const userId = String(params.userId);
    const existing = getMockAccounts().find((a) => a.id === userId);
    if (!existing) {
      return HttpResponse.json(
        { status: 404, code: 'UNKNOWN_ERROR', detail: 'User not found.' },
        { status: 404 },
      );
    }
    if (!existing.isActive) {
      return HttpResponse.json(
        {
          status: 409,
          code: 'ACCOUNT_SUSPENDED',
          detail: 'Reactivate user before promoting to Reviewer.',
        },
        { status: 409 },
      );
    }

    const updated = updateMockAccount(userId, (acc) => {
      acc.role = 'Reviewer';
    })!;

    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'PROMOTE_REVIEWER',
      entityType: 'users',
      entityId: updated.id,
      entityTitle: updated.fullName,
    });
    return HttpResponse.json(toAdminUser(updated), { status: 200 });
  }),

  // A2: Create Reviewer
  http.post('*/api/v1/admin/reviewers', async ({ request }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const body = (await request.json()) as Partial<CreateReviewerPayload>;
    const email = (body.email || '').trim().toLowerCase();
    const fullName = (body.fullName || '').trim();
    const password = body.password || '';

    if (fullName.length < 2 || !email.includes('@') || !isStrongPassword(password)) {
      return HttpResponse.json(
        { status: 422, code: 'VALIDATION_FAILED', detail: 'Invalid reviewer details.' },
        { status: 422 },
      );
    }

    const list = getMockAccounts();
    if (list.some((a) => a.email.toLowerCase() === email)) {
      return HttpResponse.json(
        {
          status: 409,
          code: 'EMAIL_ALREADY_REGISTERED',
          detail: 'Email is already registered.',
        },
        { status: 409 },
      );
    }

    const created: MockAccount = {
      id: nextAdminId('rev-user'),
      fullName,
      email,
      password,
      role: 'Reviewer',
      avatarKey: 'tarek',
      emailVerified: true,
      isActive: true,
      accountStatus: 'Active',
      createdAt: new Date().toISOString(),
      isFirstLogin: false,
      streak: { current: 0, longest: 0 },
    };
    list.unshift(created);

    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'CREATE_REVIEWER',
      entityType: 'users',
      entityId: created.id,
      entityTitle: created.fullName,
    });

    return HttpResponse.json(toAdminUser(created), { status: 201 });
  }),

  // A3: Content list
  http.get('*/api/v1/admin/content/:type', ({ request, params }) => {
    const { error } = requireAdmin(request);
    if (error) return error;

    const rawType = String(params.type);
    if (!isValidAdminContentType(rawType)) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Unknown content type.' },
        { status: 404 },
      );
    }

    const url = new URL(request.url);
    const statusFilter = (url.searchParams.get('status') || '').trim();
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') || 10));

    let items = getAdminStore()
      .content.filter((c) => c.contentType === rawType)
      .map(toAdminListItem);

    if (statusFilter && statusFilter !== 'All') {
      items = items.filter((item) => item.revisionStatus === statusFilter);
    }
    if (search) {
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(search) ||
          (item.titleAr || '').toLowerCase().includes(search) ||
          item.parentTitle.toLowerCase().includes(search) ||
          (item.parentTitleAr || '').toLowerCase().includes(search),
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

  // A4: Create content (creates pending revision)
  http.post('*/api/v1/admin/content/:type', async ({ request, params }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const rawType = String(params.type);
    if (!isValidAdminContentType(rawType)) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Unknown content type.' },
        { status: 404 },
      );
    }

    const body = (await request.json()) as AdminContentDataMap[AdminContentType];
    const validationErrors = validateContentPayload(rawType, body);
    if (validationErrors) {
      return HttpResponse.json(
        {
          status: 422,
          code: 'VALIDATION_FAILED',
          detail: 'Please check required content fields.',
          errors: validationErrors,
        },
        { status: 422 },
      );
    }

    const s = getAdminStore();
    const contentId = nextAdminId(rawType);
    const revisionId = nextAdminId('rev');
    const now = new Date().toISOString();
    const meta = resolveParentTitle(rawType, body, s);

    s.content.unshift({
      id: contentId,
      contentType: rawType,
      title: meta.title,
      titleAr: meta.titleAr,
      parentTitle: meta.parentTitle,
      parentTitleAr: meta.parentTitleAr,
      revisionStatus: 'PendingReview',
      latestRevisionId: revisionId,
      isDeleted: false,
      updatedAt: now,
      summaryMeta: meta.summaryMeta,
      data: body,
    });

    s.revisions.set(revisionId, {
      revisionId,
      contentType: rawType,
      contentId,
      revisionNumber: 1,
      status: 'PendingReview',
      reviewerFeedback: null,
      reviewedAt: null,
      createdAt: now,
      contentData: body,
    });

    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'CREATE_REVISION',
      entityType: rawType,
      entityId: contentId,
      entityTitle: meta.title,
    });

    return HttpResponse.json(
      { contentId, revisionId, status: 'PendingReview', revisionNumber: 1 },
      { status: 201 },
    );
  }),

  // A4: Update existing content (creates new pending revision)
  http.put('*/api/v1/admin/content/:type/:id', async ({ request, params }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const rawType = String(params.type);
    const id = String(params.id);
    if (!isValidAdminContentType(rawType)) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Unknown content type.' },
        { status: 404 },
      );
    }

    const s = getAdminStore();
    const item = s.content.find((c) => c.contentType === rawType && c.id === id);
    if (!item) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Content item not found.' },
        { status: 404 },
      );
    }

    const body = (await request.json()) as AdminContentDataMap[AdminContentType];
    const validationErrors = validateContentPayload(rawType, body);
    if (validationErrors) {
      return HttpResponse.json(
        {
          status: 422,
          code: 'VALIDATION_FAILED',
          detail: 'Please check required content fields.',
          errors: validationErrors,
        },
        { status: 422 },
      );
    }

    const prevRev = item.latestRevisionId ? s.revisions.get(item.latestRevisionId) : undefined;
    const revNum = (prevRev?.revisionNumber ?? 1) + 1;
    const revisionId = nextAdminId('rev');
    const now = new Date().toISOString();
    const meta = resolveParentTitle(rawType, body, s);

    item.title = meta.title;
    item.titleAr = meta.titleAr;
    item.parentTitle = meta.parentTitle;
    item.parentTitleAr = meta.parentTitleAr;
    item.summaryMeta = meta.summaryMeta;
    item.latestRevisionId = revisionId;
    item.revisionStatus = 'PendingReview';
    item.updatedAt = now;
    item.data = body;

    s.revisions.set(revisionId, {
      revisionId,
      contentType: rawType,
      contentId: item.id,
      revisionNumber: revNum,
      status: 'PendingReview',
      reviewerFeedback: null,
      reviewedAt: null,
      createdAt: now,
      contentData: body,
    });

    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'CREATE_REVISION',
      entityType: rawType,
      entityId: item.id,
      entityTitle: meta.title,
    });

    return HttpResponse.json(
      { contentId: item.id, revisionId, status: 'PendingReview', revisionNumber: revNum },
      { status: 200 },
    );
  }),

  // A4 & A5: Update revision JSON + Submit revision to review
  http.put('*/api/v1/admin/revisions/:revisionId', async ({ request, params }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const s = getAdminStore();
    const rev = s.revisions.get(String(params.revisionId));
    if (!rev) {
      return HttpResponse.json(
        { status: 404, code: 'REVISION_NOT_PENDING', detail: 'Revision not found.' },
        { status: 404 },
      );
    }

    const body = (await request.json()) as AdminContentDataMap[AdminContentType];
    const validationErrors = validateContentPayload(rev.contentType, body);
    if (validationErrors) {
      return HttpResponse.json(
        {
          status: 422,
          code: 'VALIDATION_FAILED',
          detail: 'Please check required revision fields.',
          errors: validationErrors,
        },
        { status: 422 },
      );
    }

    rev.contentData = body;
    rev.revisionNumber += 1;
    const target = s.content.find((c) => c.id === rev.contentId);
    if (target) {
      const meta = resolveParentTitle(rev.contentType, body, s);
      target.title = meta.title;
      target.parentTitle = meta.parentTitle;
      target.summaryMeta = meta.summaryMeta;
      target.data = body;
      target.updatedAt = new Date().toISOString();
    }

    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'UPDATE_REVISION',
      entityType: rev.contentType,
      entityId: rev.contentId || rev.revisionId,
      entityTitle: target?.title,
    });

    return HttpResponse.json(rev, { status: 200 });
  }),

  http.post('*/api/v1/admin/revisions/:revisionId/submit', ({ request, params }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const s = getAdminStore();
    const rev = s.revisions.get(String(params.revisionId));
    if (!rev) {
      return HttpResponse.json(
        { status: 404, code: 'REVISION_NOT_PENDING', detail: 'Revision not found.' },
        { status: 404 },
      );
    }

    rev.status = 'PendingReview';
    const target = s.content.find((c) => c.id === rev.contentId);
    if (target) {
      target.revisionStatus = 'PendingReview';
      target.updatedAt = new Date().toISOString();
    }

    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'SUBMIT_REVISION',
      entityType: rev.contentType,
      entityId: rev.contentId || rev.revisionId,
      entityTitle: target?.title,
    });

    return HttpResponse.json(
      {
        contentId: rev.contentId || rev.revisionId,
        revisionId: rev.revisionId,
        status: rev.status,
        revisionNumber: rev.revisionNumber,
      },
      { status: 200 },
    );
  }),

  // A3: Soft delete & restore
  http.delete('*/api/v1/admin/content/:type/:id', ({ request, params }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const rawType = String(params.type);
    const id = String(params.id);
    const s = getAdminStore();
    const item = s.content.find((c) => c.contentType === rawType && c.id === id);
    if (!item) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Content item not found.' },
        { status: 404 },
      );
    }

    item.isDeleted = true;
    item.revisionStatus = 'Deleted';
    item.updatedAt = new Date().toISOString();

    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'SOFT_DELETE',
      entityType: rawType,
      entityId: item.id,
      entityTitle: item.title,
    });

    return new HttpResponse(null, { status: 204 });
  }),

  http.post('*/api/v1/admin/content/:type/:id/restore', ({ request, params }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const rawType = String(params.type);
    const id = String(params.id);
    const s = getAdminStore();
    const item = s.content.find((c) => c.contentType === rawType && c.id === id);
    if (!item) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Content item not found.' },
        { status: 404 },
      );
    }

    item.isDeleted = false;
    const revStatus = item.latestRevisionId
      ? s.revisions.get(item.latestRevisionId)?.status
      : undefined;
    item.revisionStatus = revStatus && revStatus !== 'Deleted' ? revStatus : 'Published';
    item.updatedAt = new Date().toISOString();

    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'RESTORE_CONTENT',
      entityType: rawType,
      entityId: item.id,
      entityTitle: item.title,
    });

    return HttpResponse.json({ restored: true }, { status: 200 });
  }),

  // A7 & S14: Delete Community Post (Admin deletes any post + audit log; Student deletes own post only)
  http.delete('*/api/v1/community/posts/:postId', ({ request, params }) => {
    const actor = getMockAccountFromRequest(request);
    if (!actor) {
      return HttpResponse.json(
        { status: 401, code: 'INVALID_CREDENTIALS', detail: 'Authentication required.' },
        { status: 401 },
      );
    }

    const posts = getCommunityPostsStore();
    const postId = String(params.postId);
    const idx = posts.findIndex((p) => p.id === postId);
    if (idx === -1) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Post not found.' },
        { status: 404 },
      );
    }

    const target = posts[idx]!;
    if (actor.role !== 'Admin' && (actor.role !== 'Student' || target.authorId !== actor.id)) {
      return HttpResponse.json(
        { status: 403, code: 'FORBIDDEN', detail: 'Not allowed to delete this post.' },
        { status: 403 },
      );
    }

    const [removed] = posts.splice(idx, 1);
    if (actor.role === 'Admin') {
      appendAuditLog({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: 'DELETE_COMMUNITY_POST',
        entityType: 'community',
        entityId: postId,
        entityTitle: removed?.title,
      });
    }

    return new HttpResponse(null, { status: 204 });
  }),

  http.delete('*/api/v1/community/answers/:answerId', ({ request, params }) => {
    const { account: actor, error } = requireAdmin(request);
    if (error) return error;

    const posts = getCommunityPostsStore();
    const answerId = String(params.answerId);
    for (const post of posts) {
      const idx = post.answers.findIndex((a) => a.id === answerId);
      if (idx !== -1) {
        post.answers.splice(idx, 1);
        if (post.bestAnswerId === answerId) {
          post.bestAnswerId = null;
        }
        appendAuditLog({
          actorId: actor.id,
          actorName: actor.fullName,
          actorRole: actor.role,
          action: 'DELETE_COMMUNITY_ANSWER',
          entityType: 'community',
          entityId: answerId,
          entityTitle: `Answer on "${post.title}"`,
        });
        return new HttpResponse(null, { status: 204 });
      }
    }

    return HttpResponse.json(
      { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Answer not found.' },
      { status: 404 },
    );
  }),

  // A8: Audit Log
  http.get('*/api/v1/admin/audit-log', ({ request }) => {
    const { error } = requireAdmin(request);
    if (error) return error;

    const url = new URL(request.url);
    const entityType = (url.searchParams.get('entityType') || '').trim();
    const action = (url.searchParams.get('action') || '').trim();
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const dateFrom = (url.searchParams.get('dateFrom') || '').trim();
    const dateTo = (url.searchParams.get('dateTo') || '').trim();
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') || 10));

    let items = getAdminStore().auditLogs;
    if (entityType && entityType !== 'All') {
      items = items.filter((l) => l.entityType === entityType);
    }
    if (action && action !== 'All') {
      items = items.filter((l) => l.action === action);
    }
    if (dateFrom) {
      const fromTs = Date.parse(`${dateFrom}T00:00:00.000Z`);
      if (!Number.isNaN(fromTs)) {
        items = items.filter((l) => new Date(l.loggedAt).getTime() >= fromTs);
      }
    }
    if (dateTo) {
      const toTs = Date.parse(`${dateTo}T23:59:59.999Z`);
      if (!Number.isNaN(toTs)) {
        items = items.filter((l) => new Date(l.loggedAt).getTime() <= toTs);
      }
    }
    if (search) {
      items = items.filter(
        (l) =>
          l.actorName.toLowerCase().includes(search) ||
          l.action.toLowerCase().includes(search) ||
          (l.entityTitle || '').toLowerCase().includes(search) ||
          (l.entityTitleAr || '').toLowerCase().includes(search) ||
          l.entityId.toLowerCase().includes(search),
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
];
