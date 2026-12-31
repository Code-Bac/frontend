import { apiRequest, encodePathSegment } from '../../../lib/api/client';
import type {
  ReviewerQueueResponse,
  ReviewerRevisionDetail,
  ReviewerRevisionQueueItem,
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

export const reviewerApi = {
  getQueue: (params: {
    status?: string;
    type?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }) => apiRequest<ReviewerQueueResponse>(`/review/revisions${qs(params)}`),

  getRevisionDetail: (revisionId: string) =>
    apiRequest<ReviewerRevisionDetail>(
      `/review/revisions/${encodePathSegment(revisionId, 'revisionId')}`,
    ),

  approveRevision: (revisionId: string) =>
    apiRequest<ReviewerRevisionQueueItem>(
      `/review/revisions/${encodePathSegment(revisionId, 'revisionId')}/approve`,
      {
        method: 'POST',
      },
    ),

  requestChanges: (revisionId: string, comment: string) =>
    apiRequest<ReviewerRevisionQueueItem>(
      `/review/revisions/${encodePathSegment(revisionId, 'revisionId')}/request-changes`,
      {
        method: 'POST',
        body: { comment },
      },
    ),
};
