import type { PaginatedResponse } from '../../lib/api/types';
import type { AdminContentDataMap, AdminContentType, RevisionStatus } from '../admin/types';

export interface ReviewerRevisionQueueItem {
  revisionId: string;
  contentType: AdminContentType;
  contentId: string | null;
  title: string;
  parentTitle: string;
  revisionNumber: number;
  status: RevisionStatus;
  createdByName: string;
  createdAt: string;
  reviewedAt: string | null;
  reviewerFeedback: string | null;
}

export interface ReviewerQueueResponse extends PaginatedResponse<ReviewerRevisionQueueItem> {
  counts: {
    pending: number;
    changesRequested: number;
    published: number;
  };
}

export interface RevisionDiffEntry {
  field: string;
  previousValue: unknown;
  proposedValue: unknown;
  changed: boolean;
}

export interface ReviewerRevisionDetail {
  revisionId: string;
  contentType: AdminContentType;
  contentId: string | null;
  title: string;
  parentTitle: string;
  revisionNumber: number;
  status: RevisionStatus;
  isNewContent: boolean;
  createdByName: string;
  createdAt: string;
  reviewedAt: string | null;
  reviewerFeedback: string | null;
  contentData: AdminContentDataMap[AdminContentType];
  publishedData: AdminContentDataMap[AdminContentType] | null;
  diffFields: RevisionDiffEntry[];
}
