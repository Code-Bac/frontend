import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminKeys } from '../../admin/hooks/useAdminQueries';
import { reviewerApi } from '../api/reviewerApi';

export const reviewerKeys = {
  all: ['reviewer'] as const,
  queue: (filters: Record<string, string | number | undefined>) =>
    [...reviewerKeys.all, 'queue', filters] as const,
  revision: (revisionId: string) => [...reviewerKeys.all, 'revision', revisionId] as const,
};

export function useReviewerQueueQuery(filters: {
  status?: string;
  type?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: reviewerKeys.queue(filters),
    queryFn: () => reviewerApi.getQueue(filters),
    placeholderData: keepPreviousData,
  });
}

export function useReviewerRevisionQuery(revisionId: string) {
  return useQuery({
    queryKey: reviewerKeys.revision(revisionId),
    queryFn: () => reviewerApi.getRevisionDetail(revisionId),
    enabled: Boolean(revisionId),
  });
}

export function useApproveRevisionMutation(revisionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => reviewerApi.approveRevision(revisionId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: reviewerKeys.all });
      void qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

export function useRequestChangesMutation(revisionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (comment: string) => reviewerApi.requestChanges(revisionId, comment),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: reviewerKeys.all });
      void qc.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}
