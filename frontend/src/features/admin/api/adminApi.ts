import { apiRequest, encodePathSegment } from '../../../lib/api/client';
import type { UserSummary } from '../../../lib/api/types';
import type {
  AdminCommunityAnswerItem,
  AdminContentDataMap,
  AdminContentRecord,
  AdminContentType,
  AdminDashboardSummary,
  AdminProfileUpdatePayload,
  AdminReferenceOptions,
  AdminRevisionDetail,
  AdminRevisionMutationResult,
  AdminUserDetail,
  AdminUserItem,
  AiDraftQuestionItem,
  AiKnowledgeSourceItem,
  AiSourceType,
  CreateReviewerPayload,
  GenerateAiDraftsPayload,
  PagedAdminAuditLogs,
  PagedAdminCommunityPosts,
  PagedAdminContent,
  PagedAdminRevisions,
  PagedAdminUsers,
  PagedAiKnowledgeSources,
} from '../types';

function qs(params: Record<string, string | number | undefined | null>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      sp.set(k, String(v));
    }
  });
  const built = sp.toString();
  return built ? `?${built}` : '';
}

export const adminApi = {
  // A1: Dashboard
  getDashboard: () => apiRequest<AdminDashboardSummary>('/admin/dashboard'),

  // A2: Users
  getUsers: (params: {
    role?: string;
    accountStatus?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }) => apiRequest<PagedAdminUsers>(`/admin/users${qs(params)}`),

  getUserDetail: (userId: string) =>
    apiRequest<AdminUserDetail>(`/admin/users/${encodePathSegment(userId, 'userId')}`),

  triggerUserPasswordReset: (userId: string) =>
    apiRequest<{ sent: boolean; email: string }>(
      `/admin/users/${encodePathSegment(userId, 'userId')}/reset-password`,
      {
        method: 'POST',
      },
    ),

  suspendUser: (userId: string) =>
    apiRequest<AdminUserItem>(`/admin/users/${encodePathSegment(userId, 'userId')}/suspend`, {
      method: 'POST',
    }),

  banUser: (userId: string) =>
    apiRequest<AdminUserItem>(`/admin/users/${encodePathSegment(userId, 'userId')}/ban`, {
      method: 'POST',
    }),

  reactivateUser: (userId: string) =>
    apiRequest<AdminUserItem>(`/admin/users/${encodePathSegment(userId, 'userId')}/reactivate`, {
      method: 'POST',
    }),

  promoteReviewer: (userId: string) =>
    apiRequest<AdminUserItem>(
      `/admin/users/${encodePathSegment(userId, 'userId')}/promote-reviewer`,
      { method: 'POST' },
    ),

  createReviewer: (payload: CreateReviewerPayload) =>
    apiRequest<AdminUserItem>('/admin/reviewers', { method: 'POST', body: payload }),

  // A3, A4, A5: Content & Revisions
  getReferenceOptions: () => apiRequest<AdminReferenceOptions>('/admin/references'),

  getRevisionsQueue: (params: {
    status?: string;
    type?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }) => apiRequest<PagedAdminRevisions>(`/admin/revisions${qs(params)}`),

  getContentList: (
    type: AdminContentType,
    params: { status?: string; search?: string; page?: number; pageSize?: number },
  ) =>
    apiRequest<PagedAdminContent>(`/admin/content/${encodePathSegment(type, 'type')}${qs(params)}`),

  getContentItem: <T extends AdminContentType>(type: T, id: string) =>
    apiRequest<AdminContentRecord<T>>(
      `/admin/content/${encodePathSegment(type, 'type')}/${encodePathSegment(id, 'id')}`,
    ),

  createContent: <T extends AdminContentType>(type: T, data: AdminContentDataMap[T]) =>
    apiRequest<AdminRevisionMutationResult>(`/admin/content/${encodePathSegment(type, 'type')}`, {
      method: 'POST',
      body: data,
    }),

  updateContent: <T extends AdminContentType>(type: T, id: string, data: AdminContentDataMap[T]) =>
    apiRequest<AdminRevisionMutationResult>(
      `/admin/content/${encodePathSegment(type, 'type')}/${encodePathSegment(id, 'id')}`,
      {
        method: 'PUT',
        body: data,
      },
    ),

  submitRevision: (revisionId: string) =>
    apiRequest<AdminRevisionMutationResult>(
      `/admin/revisions/${encodePathSegment(revisionId, 'revisionId')}/submit`,
      {
        method: 'POST',
      },
    ),

  getRevision: (revisionId: string) =>
    apiRequest<AdminRevisionDetail>(
      `/admin/revisions/${encodePathSegment(revisionId, 'revisionId')}`,
    ),

  updateRevision: (revisionId: string, contentData: AdminContentDataMap[AdminContentType]) =>
    apiRequest<AdminRevisionDetail>(
      `/admin/revisions/${encodePathSegment(revisionId, 'revisionId')}`,
      {
        method: 'PUT',
        body: contentData,
      },
    ),

  deleteContent: (type: AdminContentType, id: string) =>
    apiRequest<void>(
      `/admin/content/${encodePathSegment(type, 'type')}/${encodePathSegment(id, 'id')}`,
      { method: 'DELETE' },
    ),

  restoreContent: (type: AdminContentType, id: string) =>
    apiRequest<void>(
      `/admin/content/${encodePathSegment(type, 'type')}/${encodePathSegment(id, 'id')}/restore`,
      { method: 'POST' },
    ),

  // A6: AI Draft Questions
  getAiDrafts: () => apiRequest<AiDraftQuestionItem[]>('/admin/ai-questions'),

  generateAiDrafts: (payload: GenerateAiDraftsPayload) =>
    apiRequest<AiDraftQuestionItem[]>('/admin/ai-questions/generate', {
      method: 'POST',
      body: payload,
    }),

  submitAiDraft: (
    draftId: string,
    payload?: Partial<{
      questionText: string;
      explanation: string;
      textbookReference: string;
      options: { optionText: string; isCorrect: boolean }[];
    }>,
  ) =>
    apiRequest<{ draft: AiDraftQuestionItem; revision: AdminRevisionMutationResult }>(
      `/admin/ai-questions/${encodePathSegment(draftId, 'draftId')}/submit`,
      { method: 'POST', body: payload ?? {} },
    ),

  discardAiDraft: (draftId: string) =>
    apiRequest<void>(`/admin/ai-questions/${encodePathSegment(draftId, 'draftId')}`, {
      method: 'DELETE',
    }),

  // A7: Community Moderation
  getCommunityPosts: (params: {
    lessonId?: string;
    resolution?: 'unanswered' | 'resolved' | 'reported';
    search?: string;
    page?: number;
    pageSize?: number;
  }) => apiRequest<PagedAdminCommunityPosts>(`/admin/community/posts${qs(params)}`),

  replyToCommunityPost: (postId: string, content: string) =>
    apiRequest<AdminCommunityAnswerItem>(
      `/admin/community/posts/${encodePathSegment(postId, 'postId')}/reply`,
      {
        method: 'POST',
        body: { content },
      },
    ),

  dismissCommunityReports: (postId: string) =>
    apiRequest<{ dismissed: boolean }>(
      `/admin/community/posts/${encodePathSegment(postId, 'postId')}/reports/dismiss`,
      {
        method: 'POST',
      },
    ),

  deleteCommunityPost: (postId: string) =>
    apiRequest<void>(`/community/posts/${encodePathSegment(postId, 'postId')}`, {
      method: 'DELETE',
    }),

  deleteCommunityAnswer: (answerId: string) =>
    apiRequest<void>(`/community/answers/${encodePathSegment(answerId, 'answerId')}`, {
      method: 'DELETE',
    }),

  // A8: Audit Log
  getAuditLogs: (params: {
    entityType?: string;
    action?: string;
    search?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    pageSize?: number;
  }) => apiRequest<PagedAdminAuditLogs>(`/admin/audit-log${qs(params)}`),

  // A9: AI Knowledge Sources
  getAiSources: (params: { page?: number; pageSize?: number }) =>
    apiRequest<PagedAiKnowledgeSources>(`/admin/ai-sources${qs(params)}`),

  createAiSource: (payload: { title: string; sourceType: AiSourceType; urlOrReference: string }) =>
    apiRequest<AiKnowledgeSourceItem>('/admin/ai-sources', { method: 'POST', body: payload }),

  reindexAiSource: (sourceId: string) =>
    apiRequest<AiKnowledgeSourceItem>(
      `/admin/ai-sources/${encodePathSegment(sourceId, 'sourceId')}/reindex`,
      { method: 'POST' },
    ),

  deleteAiSource: (sourceId: string) =>
    apiRequest<void>(`/admin/ai-sources/${encodePathSegment(sourceId, 'sourceId')}`, {
      method: 'DELETE',
    }),

  // A10: Profile
  updateProfile: (payload: AdminProfileUpdatePayload) =>
    apiRequest<UserSummary>('/users/profile', { method: 'PUT', body: payload }),

  changePassword: (payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => apiRequest<void>('/auth/change-password', { method: 'POST', body: payload }),

  deleteAccount: () => apiRequest<void>('/users/me', { method: 'DELETE' }),
};
