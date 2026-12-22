import { http, HttpResponse } from 'msw';
import type {
  ReviewerDecisionHistoryItem,
  ReviewerRevisionDetail,
  ReviewerRevisionQueueItem,
  RevisionDiffEntry,
} from '../../features/reviewer/types';
import { appendAuditLog, getAdminStore, resolveParentTitle } from '../data/adminData';
import { getMockAccountFromRequest } from './auth';

function findNextPendingRevisionId(
  s: ReturnType<typeof getAdminStore>,
  excludeRevisionId?: string,
): string | null {
  return (
    Array.from(s.revisions.values())
      .filter((r) => {
        if (r.status !== 'PendingReview') return false;
        if (excludeRevisionId && r.revisionId === excludeRevisionId) return false;
        const content = s.content.find((c) => c.id === r.contentId);
        return !content?.isDeleted;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]?.revisionId ?? null
  );
}

function requireReviewer(request: Request) {
  const account = getMockAccountFromRequest(request);
  if (!account) {
    return {
      error: HttpResponse.json(
        { status: 401, code: 'INVALID_CREDENTIALS', detail: 'Authentication required.' },
        { status: 401 },
      ),
    } as const;
  }
  if (account.role !== 'Reviewer') {
    return {
      error: HttpResponse.json(
        { status: 403, code: 'FORBIDDEN', detail: 'Reviewer access required.' },
        { status: 403 },
      ),
    } as const;
  }
  return { account } as const;
}

function normalizeStatusParam(raw: string): string {
  const lower = raw.trim().toLowerCase();
  if (!lower || lower === 'pending') return 'PendingReview';
  if (lower === 'all') return 'All';
  return raw.trim();
}

export const reviewerHandlers = [
  // List revisions queue
  http.get('*/api/v1/review/revisions', ({ request }) => {
    const { error } = requireReviewer(request);
    if (error) return error;

    const url = new URL(request.url);
    const statusFilter = normalizeStatusParam(url.searchParams.get('status') || 'PendingReview');
    const typeFilter = (url.searchParams.get('type') || '').trim();
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') || 10));

    const s = getAdminStore();
    const allRevisions: ReviewerRevisionQueueItem[] = Array.from(s.revisions.values())
      .filter((rev) => {
        const content = s.content.find((c) => c.id === rev.contentId);
        // Hide superseded historical Published snapshots when a newer revision is active
        if (
          rev.status === 'Published' &&
          content?.latestRevisionId &&
          content.latestRevisionId !== rev.revisionId &&
          content.revisionStatus === 'Published'
        ) {
          return false;
        }
        return true;
      })
      .map((rev) => {
        const content = s.content.find((c) => c.id === rev.contentId);
        const hasPriorPublished = Array.from(s.revisions.values()).some(
          (other) =>
            other.contentId === rev.contentId &&
            other.revisionId !== rev.revisionId &&
            other.status === 'Published' &&
            other.revisionNumber < rev.revisionNumber,
        );
        return {
          revisionId: rev.revisionId,
          contentType: rev.contentType,
          contentId: rev.contentId,
          title: content?.title ?? rev.revisionId,
          titleAr: content?.titleAr,
          parentTitle: content?.parentTitle ?? rev.contentType,
          parentTitleAr: content?.parentTitleAr,
          revisionNumber: rev.revisionNumber,
          isNewContent: !hasPriorPublished && rev.revisionNumber === 1,
          status: content?.isDeleted ? 'Deleted' : rev.status,
          createdByName: 'Hisham Mansour',
          createdAt: rev.createdAt,
          reviewedAt: rev.reviewedAt,
          reviewerFeedback: rev.reviewerFeedback,
          reviewerFeedbackAr: rev.reviewerFeedbackAr ?? null,
        };
      });

    const counts = {
      pending: allRevisions.filter((r) => r.status === 'PendingReview').length,
      changesRequested: allRevisions.filter((r) => r.status === 'ChangesRequested').length,
      published: allRevisions.filter((r) => r.status === 'Published').length,
    };
    const nextPendingRevisionId = findNextPendingRevisionId(s);

    const nowMs = Date.now();
    const dayMs = 86400000;
    const reviewLogs = s.auditLogs.filter(
      (l) => l.action === 'APPROVE_REVISION' || l.action === 'REQUEST_CHANGES',
    );
    const reviewedToday = reviewLogs.filter((l) => nowMs - Date.parse(l.loggedAt) <= dayMs).length;
    const reviewedThisWeek = Math.max(
      reviewLogs.filter((l) => nowMs - Date.parse(l.loggedAt) <= dayMs * 7).length,
      allRevisions.filter((r) => r.status === 'ChangesRequested' && r.reviewedAt).length,
    );

    let filtered = allRevisions.filter((r) => r.status !== 'Deleted');
    if (statusFilter === 'Reviewed') {
      filtered = filtered.filter(
        (r) =>
          (r.status === 'Published' || r.status === 'ChangesRequested') && Boolean(r.reviewedAt),
      );
    } else if (statusFilter !== 'All') {
      filtered = filtered.filter((r) => r.status === statusFilter);
    }
    if (typeFilter && typeFilter !== 'All') {
      filtered = filtered.filter((r) => r.contentType === typeFilter);
    }
    if (search) {
      filtered = filtered.filter(
        (r) =>
          r.title.toLowerCase().includes(search) ||
          (r.titleAr || '').toLowerCase().includes(search) ||
          r.parentTitle.toLowerCase().includes(search) ||
          (r.parentTitleAr || '').toLowerCase().includes(search) ||
          (r.reviewerFeedback || '').toLowerCase().includes(search) ||
          (r.reviewerFeedbackAr || '').toLowerCase().includes(search),
      );
    }

    if (statusFilter === 'Reviewed') {
      filtered.sort((a, b) =>
        (b.reviewedAt ?? b.createdAt).localeCompare(a.reviewedAt ?? a.createdAt),
      );
    } else {
      filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    const start = (page - 1) * pageSize;
    return HttpResponse.json(
      {
        items: filtered.slice(start, start + pageSize),
        page,
        pageSize,
        totalCount: filtered.length,
        counts,
        stats: { reviewedToday, reviewedThisWeek },
        nextPendingRevisionId,
      },
      { status: 200 },
    );
  }),

  // Inspect single revision + diff against published version
  http.get('*/api/v1/review/revisions/:revisionId', ({ request, params }) => {
    const { error } = requireReviewer(request);
    if (error) return error;

    const s = getAdminStore();
    const rev = s.revisions.get(String(params.revisionId));
    if (!rev) {
      return HttpResponse.json(
        { status: 404, code: 'REVISION_NOT_PENDING', detail: 'Revision not found.' },
        { status: 404 },
      );
    }

    const content = s.content.find((c) => c.id === rev.contentId);
    const priorPublished =
      Array.from(s.revisions.values())
        .filter(
          (other) =>
            other.contentId === rev.contentId &&
            other.revisionId !== rev.revisionId &&
            other.status === 'Published' &&
            other.revisionNumber < rev.revisionNumber,
        )
        .sort((a, b) => b.revisionNumber - a.revisionNumber)[0] ?? null;
    const publishedData = priorPublished?.contentData ?? null;

    const proposedObj = rev.contentData as unknown as Record<string, unknown>;
    const publishedObj = publishedData as unknown as Record<string, unknown> | null;
    const keys = Array.from(
      new Set([...Object.keys(proposedObj), ...(publishedObj ? Object.keys(publishedObj) : [])]),
    );

    const diffFields: RevisionDiffEntry[] = keys.map((field) => {
      const prev = publishedObj ? publishedObj[field] : undefined;
      const next = proposedObj[field];
      const changed = publishedObj ? JSON.stringify(prev) !== JSON.stringify(next) : false;
      return {
        field,
        previousValue: prev,
        proposedValue: next,
        changed,
      };
    });

    const relatedRevs = rev.contentId
      ? Array.from(s.revisions.values()).filter((other) => other.contentId === rev.contentId)
      : [rev];
    const decisionHistory: ReviewerDecisionHistoryItem[] = relatedRevs
      .sort((a, b) => b.revisionNumber - a.revisionNumber)
      .map((other) => ({
        revisionId: other.revisionId,
        revisionNumber: other.revisionNumber,
        status: other.status,
        reviewerName: other.reviewedAt ? 'Tarek El-Masry' : null,
        feedback: other.reviewerFeedback,
        feedbackAr: other.reviewerFeedbackAr ?? null,
        createdAt: other.createdAt,
        reviewedAt: other.reviewedAt,
      }));

    const detail: ReviewerRevisionDetail = {
      revisionId: rev.revisionId,
      contentType: rev.contentType,
      contentId: rev.contentId,
      title: content?.title ?? rev.revisionId,
      titleAr: content?.titleAr,
      parentTitle: content?.parentTitle ?? rev.contentType,
      parentTitleAr: content?.parentTitleAr,
      revisionNumber: rev.revisionNumber,
      status: rev.status,
      isNewContent: !publishedData && rev.revisionNumber === 1,
      createdByName: 'Hisham Mansour',
      createdAt: rev.createdAt,
      reviewedAt: rev.reviewedAt,
      reviewerFeedback: rev.reviewerFeedback,
      reviewerFeedbackAr: rev.reviewerFeedbackAr ?? null,
      contentData: rev.contentData,
      publishedData,
      diffFields,
      nextPendingRevisionId: findNextPendingRevisionId(s, rev.revisionId),
      decisionHistory,
    };

    return HttpResponse.json(detail, { status: 200 });
  }),

  // Approve & Publish
  http.post('*/api/v1/review/revisions/:revisionId/approve', ({ request, params }) => {
    const { account: actor, error } = requireReviewer(request);
    if (error) return error;

    const s = getAdminStore();
    const rev = s.revisions.get(String(params.revisionId));
    if (!rev) {
      return HttpResponse.json(
        { status: 404, code: 'REVISION_NOT_PENDING', detail: 'Revision not found.' },
        { status: 404 },
      );
    }
    if (rev.status !== 'PendingReview') {
      return HttpResponse.json(
        {
          status: 409,
          code: 'REVISION_NOT_PENDING',
          detail: 'This revision is no longer pending review.',
        },
        { status: 409 },
      );
    }

    const now = new Date().toISOString();
    rev.status = 'Published';
    rev.reviewedAt = now;
    const target = s.content.find((c) => c.id === rev.contentId);
    if (target) {
      const meta = resolveParentTitle(rev.contentType, rev.contentData, s);
      target.title = meta.title;
      target.titleAr = meta.titleAr;
      target.parentTitle = meta.parentTitle;
      target.parentTitleAr = meta.parentTitleAr;
      target.summaryMeta = meta.summaryMeta;
      target.data = rev.contentData;
      target.latestRevisionId = rev.revisionId;
      target.revisionStatus = 'Published';
      target.isDeleted = false;
      target.updatedAt = now;
    }

    appendAuditLog({
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'APPROVE_REVISION',
      entityType: rev.contentType,
      entityId: rev.contentId || rev.revisionId,
      entityTitle: target?.title,
    });

    return HttpResponse.json(
      {
        revisionId: rev.revisionId,
        contentType: rev.contentType,
        contentId: rev.contentId,
        title: target?.title ?? rev.revisionId,
        parentTitle: target?.parentTitle ?? rev.contentType,
        revisionNumber: rev.revisionNumber,
        status: rev.status,
        createdByName: 'Hisham Mansour',
        createdAt: rev.createdAt,
        reviewedAt: rev.reviewedAt,
        reviewerFeedback: rev.reviewerFeedback,
        nextPendingRevisionId: findNextPendingRevisionId(s, rev.revisionId),
      },
      { status: 200 },
    );
  }),

  // Request Changes (comment required)
  http.post(
    '*/api/v1/review/revisions/:revisionId/request-changes',
    async ({ request, params }) => {
      const { account: actor, error } = requireReviewer(request);
      if (error) return error;

      const s = getAdminStore();
      const rev = s.revisions.get(String(params.revisionId));
      if (!rev) {
        return HttpResponse.json(
          { status: 404, code: 'REVISION_NOT_PENDING', detail: 'Revision not found.' },
          { status: 404 },
        );
      }
      if (rev.status !== 'PendingReview') {
        return HttpResponse.json(
          {
            status: 409,
            code: 'REVISION_NOT_PENDING',
            detail: 'This revision is no longer pending review.',
          },
          { status: 409 },
        );
      }

      const body = (await request.json().catch(() => ({}))) as { comment?: string };
      const comment = (body.comment || '').trim();
      if (!comment) {
        return HttpResponse.json(
          {
            status: 422,
            code: 'VALIDATION_FAILED',
            detail: 'Feedback comment is required.',
            errors: { comment: ['Feedback comment is required.'] },
          },
          { status: 422 },
        );
      }

      const now = new Date().toISOString();
      rev.status = 'ChangesRequested';
      rev.reviewerFeedback = comment;
      rev.reviewerFeedbackAr = null;
      rev.reviewedAt = now;

      const target = s.content.find((c) => c.id === rev.contentId);
      if (target) {
        target.revisionStatus = 'ChangesRequested';
        target.updatedAt = now;
      }

      appendAuditLog({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: 'REQUEST_CHANGES',
        entityType: rev.contentType,
        entityId: rev.contentId || rev.revisionId,
        entityTitle: target?.title,
      });

      return HttpResponse.json(
        {
          revisionId: rev.revisionId,
          contentType: rev.contentType,
          contentId: rev.contentId,
          title: target?.title ?? rev.revisionId,
          parentTitle: target?.parentTitle ?? rev.contentType,
          revisionNumber: rev.revisionNumber,
          status: rev.status,
          createdByName: 'Hisham Mansour',
          createdAt: rev.createdAt,
          reviewedAt: rev.reviewedAt,
          reviewerFeedback: rev.reviewerFeedback,
          nextPendingRevisionId: findNextPendingRevisionId(s, rev.revisionId),
        },
        { status: 200 },
      );
    },
  ),
];
