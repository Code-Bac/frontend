import type { PaginatedResponse } from '../../lib/api/types';
import type { AdminContentDataMap, AdminContentType, RevisionStatus } from '../admin/types';

export interface ReviewerRevisionQueueItem {
  revisionId: string;
  contentType: AdminContentType;
  contentId: string | null;
  title: string;
  titleAr?: string;
  parentTitle: string;
  parentTitleAr?: string;
  revisionNumber: number;
  isNewContent?: boolean;
  status: RevisionStatus;
  createdByName: string;
  createdAt: string;
  reviewedAt: string | null;
  reviewerFeedback: string | null;
  reviewerFeedbackAr?: string | null;
  nextPendingRevisionId?: string | null;
}

export interface ReviewerDecisionHistoryItem {
  revisionId: string;
  revisionNumber: number;
  status: RevisionStatus;
  reviewerName?: string | null;
  feedback: string | null;
  feedbackAr?: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

export interface ReviewerQueueResponse extends PaginatedResponse<ReviewerRevisionQueueItem> {
  counts: {
    pending: number;
    changesRequested: number;
    published: number;
  };
  stats?: {
    reviewedToday: number;
    reviewedThisWeek: number;
  };
  nextPendingRevisionId?: string | null;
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
  titleAr?: string;
  parentTitle: string;
  parentTitleAr?: string;
  revisionNumber: number;
  status: RevisionStatus;
  isNewContent: boolean;
  createdByName: string;
  createdAt: string;
  reviewedAt: string | null;
  reviewerFeedback: string | null;
  reviewerFeedbackAr?: string | null;
  contentData: AdminContentDataMap[AdminContentType];
  publishedData: AdminContentDataMap[AdminContentType] | null;
  diffFields: RevisionDiffEntry[];
  nextPendingRevisionId?: string | null;
  decisionHistory?: ReviewerDecisionHistoryItem[];
}
