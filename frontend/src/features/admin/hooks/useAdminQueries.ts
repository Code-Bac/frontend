import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../app/providers/AuthProvider';
import { adminApi } from '../api/adminApi';
import type {
  AdminContentDataMap,
  AdminContentType,
  AdminProfileUpdatePayload,
  AiSourceType,
  CreateReviewerPayload,
  GenerateAiDraftsPayload,
} from '../types';

export const adminKeys = {
  all: ['admin'] as const,
  dashboard: () => [...adminKeys.all, 'dashboard'] as const,
  users: (filters: Record<string, string | number | undefined>) =>
    [...adminKeys.all, 'users', filters] as const,
  userDetail: (userId: string) => [...adminKeys.all, 'userDetail', userId] as const,
  references: () => [...adminKeys.all, 'references'] as const,
  revisionsQueue: (filters: Record<string, string | number | undefined>) =>
    [...adminKeys.all, 'revisionsQueue', filters] as const,
  contentList: (type: AdminContentType, filters: Record<string, string | number | undefined>) =>
    [...adminKeys.all, 'content', type, filters] as const,
  contentItem: (type: AdminContentType, id: string) =>
    [...adminKeys.all, 'contentItem', type, id] as const,
  revision: (revisionId: string) => [...adminKeys.all, 'revision', revisionId] as const,
  aiDrafts: () => [...adminKeys.all, 'aiDrafts'] as const,
  communityPosts: (filters: Record<string, string | number | undefined>) =>
    [...adminKeys.all, 'communityPosts', filters] as const,
  auditLogs: (filters: Record<string, string | number | undefined>) =>
    [...adminKeys.all, 'auditLogs', filters] as const,
  aiSources: (page: number) => [...adminKeys.all, 'aiSources', page] as const,
};

export function useAdminDashboardQuery() {
  return useQuery({
    queryKey: adminKeys.dashboard(),
    queryFn: adminApi.getDashboard,
  });
}

export function useAdminUsersQuery(filters: {
  role?: string;
  accountStatus?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: adminKeys.users(filters),
    queryFn: () => adminApi.getUsers(filters),
    placeholderData: keepPreviousData,
  });
}

export function useAdminUserDetailQuery(userId: string | null) {
  return useQuery({
    queryKey: adminKeys.userDetail(userId ?? 'none'),
    queryFn: () => adminApi.getUserDetail(userId!),
    enabled: Boolean(userId),
  });
}

export function useTriggerPasswordResetMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => adminApi.triggerUserPasswordReset(userId),
    onSuccess: (_res, userId) => {
      void qc.invalidateQueries({ queryKey: adminKeys.userDetail(userId) });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useAdminUserActionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      action,
      userId,
    }: {
      action: 'suspend' | 'ban' | 'reactivate' | 'promote';
      userId: string;
    }) => {
      if (action === 'suspend') return adminApi.suspendUser(userId);
      if (action === 'ban') return adminApi.banUser(userId);
      if (action === 'reactivate') return adminApi.reactivateUser(userId);
      return adminApi.promoteReviewer(userId);
    },
    onSuccess: (_res, vars) => {
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'users'] });
      void qc.invalidateQueries({ queryKey: adminKeys.userDetail(vars.userId) });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'communityPosts'] });
      void qc.invalidateQueries({ queryKey: adminKeys.dashboard() });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useCreateReviewerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateReviewerPayload) => adminApi.createReviewer(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'users'] });
      void qc.invalidateQueries({ queryKey: adminKeys.dashboard() });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useAdminReferencesQuery(enabled = true) {
  return useQuery({
    queryKey: adminKeys.references(),
    queryFn: adminApi.getReferenceOptions,
    enabled,
  });
}

export function useAdminRevisionsQueueQuery(filters: {
  status?: string;
  type?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: adminKeys.revisionsQueue(filters),
    queryFn: () => adminApi.getRevisionsQueue(filters),
    placeholderData: keepPreviousData,
  });
}

export function useAdminContentListQuery(
  type: AdminContentType,
  filters: { status?: string; search?: string; page?: number; pageSize?: number },
  enabled = true,
) {
  return useQuery({
    queryKey: adminKeys.contentList(type, filters),
    queryFn: () => adminApi.getContentList(type, filters),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useAdminContentItemQuery(type: AdminContentType, id?: string) {
  return useQuery({
    queryKey: adminKeys.contentItem(type, id ?? 'new'),
    queryFn: () => adminApi.getContentItem(type, id!),
    enabled: Boolean(id),
  });
}

export function useSaveAndSubmitContentMutation(type: AdminContentType, id?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: AdminContentDataMap[AdminContentType]) => {
      const saved = id
        ? await adminApi.updateContent(type, id, data)
        : await adminApi.createContent(type, data);
      if (saved.status !== 'PendingReview') {
        return adminApi.submitRevision(saved.revisionId);
      }
      return saved;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'content'] });
      void qc.invalidateQueries({ queryKey: adminKeys.dashboard() });
      void qc.invalidateQueries({ queryKey: adminKeys.references() });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useSubmitRevisionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (revisionId: string) => adminApi.submitRevision(revisionId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'content'] });
      void qc.invalidateQueries({ queryKey: adminKeys.dashboard() });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useDeleteOrRestoreContentMutation(type: AdminContentType) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'delete' | 'restore' }) =>
      action === 'delete' ? adminApi.deleteContent(type, id) : adminApi.restoreContent(type, id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'content'] });
      void qc.invalidateQueries({ queryKey: adminKeys.dashboard() });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useAdminRevisionQuery(revisionId: string) {
  return useQuery({
    queryKey: adminKeys.revision(revisionId),
    queryFn: () => adminApi.getRevision(revisionId),
    enabled: Boolean(revisionId),
  });
}

export function useResubmitRevisionMutation(revisionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (contentData: AdminContentDataMap[AdminContentType]) => {
      await adminApi.updateRevision(revisionId, contentData);
      return adminApi.submitRevision(revisionId);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.revision(revisionId) });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'content'] });
      void qc.invalidateQueries({ queryKey: adminKeys.dashboard() });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useAiDraftsQuery() {
  return useQuery({
    queryKey: adminKeys.aiDrafts(),
    queryFn: adminApi.getAiDrafts,
  });
}

export function useGenerateAiDraftsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: GenerateAiDraftsPayload) => adminApi.generateAiDrafts(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.aiDrafts() });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useSubmitAiDraftMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: {
      draftId: string;
      payload?: Partial<{
        questionText: string;
        explanation: string;
        textbookReference: string;
        options: { optionText: string; isCorrect: boolean }[];
      }>;
    }) => adminApi.submitAiDraft(vars.draftId, vars.payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.aiDrafts() });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'content'] });
      void qc.invalidateQueries({ queryKey: adminKeys.dashboard() });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useDiscardAiDraftMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (draftId: string) => adminApi.discardAiDraft(draftId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: adminKeys.aiDrafts() });
    },
  });
}

export function useAdminCommunityPostsQuery(filters: {
  lessonId?: string;
  resolution?: 'unanswered' | 'resolved' | 'reported';
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: adminKeys.communityPosts(filters),
    queryFn: () => adminApi.getCommunityPosts(filters),
    placeholderData: keepPreviousData,
  });
}

export function useAdminCommunityReplyMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, content }: { postId: string; content: string }) =>
      adminApi.replyToCommunityPost(postId, content),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'communityPosts'] });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useDismissCommunityReportsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) => adminApi.dismissCommunityReports(postId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'communityPosts'] });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useDeleteCommunityItemMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ kind, id }: { kind: 'post' | 'answer'; id: string }) =>
      kind === 'post' ? adminApi.deleteCommunityPost(id) : adminApi.deleteCommunityAnswer(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'communityPosts'] });
      void qc.invalidateQueries({ queryKey: adminKeys.dashboard() });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useAdminAuditLogsQuery(filters: {
  entityType?: string;
  action?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: adminKeys.auditLogs(filters),
    queryFn: () => adminApi.getAuditLogs(filters),
    placeholderData: keepPreviousData,
  });
}

export function useAdminAiSourcesQuery(page: number) {
  return useQuery({
    queryKey: adminKeys.aiSources(page),
    queryFn: () => adminApi.getAiSources({ page, pageSize: 10 }),
    placeholderData: keepPreviousData,
  });
}

export function useCreateAiSourceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { title: string; sourceType: AiSourceType; urlOrReference: string }) =>
      adminApi.createAiSource(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'aiSources'] });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useReindexAiSourceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sourceId: string) => adminApi.reindexAiSource(sourceId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'aiSources'] });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useDeleteAiSourceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sourceId: string) => adminApi.deleteAiSource(sourceId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'aiSources'] });
      void qc.invalidateQueries({ queryKey: [...adminKeys.all, 'auditLogs'] });
    },
  });
}

export function useUpdateAdminProfileMutation() {
  const { updateUser } = useAuth();
  return useMutation({
    mutationFn: (payload: AdminProfileUpdatePayload) => adminApi.updateProfile(payload),
    onSuccess: (updated) => {
      updateUser(updated);
    },
  });
}
