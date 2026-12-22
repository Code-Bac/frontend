import type { PaginatedResponse, UserRole, UserSummary } from '../../lib/api/types';
import type { DifficultyLevel, QuestionType, ScorePolicy } from '../student/types';

export type AdminAccountStatus = 'Active' | 'Suspended' | 'Banned';

export type AdminContentType =
  | 'subjects'
  | 'units'
  | 'lessons'
  | 'questions'
  | 'resources'
  | 'summaries'
  | 'exercises'
  | 'quizzes'
  | 'mock-exams'
  | 'glossary';

export const ADMIN_CONTENT_TYPES: readonly AdminContentType[] = [
  'subjects',
  'units',
  'lessons',
  'questions',
  'resources',
  'summaries',
  'exercises',
  'quizzes',
  'mock-exams',
  'glossary',
] as const;

export type RevisionStatus = 'Published' | 'PendingReview' | 'ChangesRequested' | 'Deleted';

export interface AdminDashboardSummary {
  studentsCount: number;
  parentsCount: number;
  pendingRevisionsCount: number;
  communityPostsCount: number;
  changesRequestedCount?: number;
  publishedContentCount?: number;
  pipelineByType?: {
    type: AdminContentType;
    published: number;
    pending: number;
    changesRequested: number;
  }[];
  dailyActiveStudents?: {
    date: string;
    label: string;
    labelAr: string;
    activeStudents: number;
    submissions: number;
  }[];
  weakestTopics?: {
    lessonId: string;
    title: string;
    titleAr: string;
    avgAccuracy: number;
    attemptsCount: number;
  }[];
  recentRevisions?: AdminContentListItem[];
}

export interface AdminUserItem {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  isActive: boolean;
  accountStatus: AdminAccountStatus;
  avatarKey?: string;
  createdAt: string;
}

export interface AdminUserDetail extends AdminUserItem {
  gender?: 'Male' | 'Female' | null;
  governorateId?: string;
  cityId?: string;
  schoolName?: string;
  grade?: string;
  studyType?: 'General' | 'Azhar' | null;
  lastActiveAt?: string;
  studentStats?: {
    totalPoints: number;
    currentStreak: number;
    longestStreak: number;
    completedLessons: number;
    linkedParentName: string | null;
    communityPostsCount: number;
  };
  linkedStudents?: {
    id: string;
    fullName: string;
    email: string;
    totalPoints: number;
  }[];
  reviewerStats?: {
    totalReviews: number;
    approvedCount: number;
    changesRequestedCount: number;
  };
  recentAuditLogs: AdminAuditLogItem[];
}

export type PagedAdminUsers = PaginatedResponse<AdminUserItem>;

export interface CreateReviewerPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface AdminContentListItem {
  id: string;
  contentType: AdminContentType;
  title: string;
  titleAr?: string;
  parentTitle: string;
  parentTitleAr?: string;
  revisionStatus: RevisionStatus;
  latestRevisionId: string | null;
  isDeleted: boolean;
  updatedAt: string;
  summaryMeta?: string;
  reviewerFeedback?: string | null;
  reviewerFeedbackAr?: string | null;
}

export type PagedAdminContent = PaginatedResponse<AdminContentListItem>;

export interface PagedAdminRevisions extends PaginatedResponse<AdminContentListItem> {
  counts: {
    pending: number;
    changesRequested: number;
    published: number;
  };
}

export interface SubjectContentData {
  title: string;
  titleAr?: string;
  description: string;
  termLabel?: string;
}

export interface UnitContentData {
  subjectId: string;
  unitNumber: number;
  orderNumber: number;
  title: string;
  titleAr?: string;
  description: string;
}

export interface LessonContentData {
  unitId: string;
  title: string;
  titleAr?: string;
  orderNumber: number;
  estimatedDuration: number;
  textbookReference: string;
  content: string;
  youtubeUrl?: string;
  glossaryTermIds: string[];
}

export interface QuestionOptionInput {
  id?: string;
  optionText: string;
  isCorrect: boolean;
}

export interface QuestionContentData {
  lessonId: string;
  questionType: QuestionType;
  difficulty: DifficultyLevel;
  questionText: string;
  textbookReference: string;
  explanation: string;
  options: QuestionOptionInput[];
}

export interface ResourceContentData {
  lessonId: string;
  title: string;
  resourceType: 'video' | 'diagram' | 'file';
  url: string;
}

export interface SummaryContentData {
  scope: 'Lesson' | 'Unit';
  lessonId?: string;
  unitId?: string;
  content: string;
}

export interface ExerciseTestCaseInput {
  id?: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
}

export interface ExerciseContentData {
  lessonId: string;
  title: string;
  difficulty: DifficultyLevel;
  description: string;
  starterCode: string;
  solutionCode: string;
  testCases: ExerciseTestCaseInput[];
  hints: string[];
}

export interface QuizContentData {
  lessonId: string;
  title: string;
  maxAttempts: number | null;
  scorePolicy: ScorePolicy;
  questionIds: string[];
}

export interface MockExamContentData {
  title: string;
  durationMinutes: number;
  maxAttempts: number | null;
  scorePolicy: ScorePolicy;
  questionIds: string[];
}

export interface GlossaryContentData {
  termEn: string;
  termAr: string;
  definitionEn: string;
  definitionAr: string;
}

export type AdminContentDataMap = {
  subjects: SubjectContentData;
  units: UnitContentData;
  lessons: LessonContentData;
  questions: QuestionContentData;
  resources: ResourceContentData;
  summaries: SummaryContentData;
  exercises: ExerciseContentData;
  quizzes: QuizContentData;
  'mock-exams': MockExamContentData;
  glossary: GlossaryContentData;
};

export interface AdminContentRecord<T extends AdminContentType = AdminContentType> {
  id: string;
  contentType: T;
  latestRevisionId: string | null;
  revisionStatus: RevisionStatus;
  isDeleted: boolean;
  updatedAt: string;
  data: AdminContentDataMap[T];
}

export interface AdminRevisionMutationResult {
  contentId: string;
  revisionId: string;
  status: RevisionStatus;
  revisionNumber: number;
}

export interface AdminRevisionDetail {
  revisionId: string;
  contentType: AdminContentType;
  contentId: string | null;
  revisionNumber: number;
  status: RevisionStatus;
  reviewerFeedback: string | null;
  reviewerFeedbackAr?: string | null;
  reviewedAt: string | null;
  createdAt: string;
  contentData: AdminContentDataMap[AdminContentType];
}

export interface AdminReferenceOptions {
  subjects: { id: string; title: string; titleAr?: string }[];
  units: { id: string; subjectId: string; unitNumber: number; title: string; titleAr?: string }[];
  lessons: { id: string; unitId: string; orderIndex: number; title: string; titleAr?: string }[];
  questions: {
    id: string;
    lessonId: string;
    lessonTitle: string;
    questionText: string;
    difficulty: DifficultyLevel;
  }[];
  glossaryTerms: {
    id: string;
    termEn: string;
    termAr: string;
    definitionEn: string;
    definitionAr: string;
  }[];
}

export interface AiDraftOption {
  optionText: string;
  isCorrect: boolean;
}

export interface AiDraftQuestionItem {
  id: string;
  lessonId: string;
  lessonTitle: string;
  difficulty: DifficultyLevel;
  questionType: QuestionType;
  questionText: string;
  explanation: string;
  textbookReference: string;
  options: AiDraftOption[];
  status: 'Draft' | 'Submitted' | 'Discarded';
  createdAt: string;
  submittedRevisionId?: string | null;
}

export interface GenerateAiDraftsPayload {
  lessonId: string;
  count: number;
  difficulty: DifficultyLevel;
  focusTopic?: string;
}

export interface AdminCommunityAnswerItem {
  id: string;
  authorName: string;
  authorAvatarKey?: string;
  content: string;
  isBestAnswer: boolean;
  isModeratorReply?: boolean;
  createdAt: string;
}

export interface AdminCommunityReportItem {
  id: string;
  reporterName: string;
  reason: string;
  answerId?: string;
  createdAt: string;
}

export interface AdminCommunityPostItem {
  id: string;
  title: string;
  content: string;
  lessonId: string | null;
  lessonTitle: string | null;
  lessonTitleAr?: string | null;
  authorId: string;
  authorName: string;
  authorAvatarKey?: string;
  authorStatus?: AdminAccountStatus;
  authorRole?: UserRole;
  createdAt: string;
  answerCount: number;
  hasBestAnswer: boolean;
  reportsCount: number;
  reports: AdminCommunityReportItem[];
  answers: AdminCommunityAnswerItem[];
}

export interface PagedAdminCommunityPosts extends PaginatedResponse<AdminCommunityPostItem> {
  reportedCount?: number;
}

export interface AdminAuditLogItem {
  logId: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  entityTitle?: string;
  entityTitleAr?: string;
  loggedAt: string;
}

export type PagedAdminAuditLogs = PaginatedResponse<AdminAuditLogItem>;

export type AiSourceType = 'Textbook' | 'CurriculumGuide' | 'ApprovedNotes';
export type AiIndexingStatus = 'Pending' | 'Indexing' | 'Indexed' | 'Failed';

export interface AiKnowledgeSourceItem {
  id: string;
  title: string;
  sourceType: AiSourceType;
  urlOrReference: string;
  indexingStatus: AiIndexingStatus;
  chunksCount: number;
  updatedAt: string;
}

export interface PagedAiKnowledgeSources extends PaginatedResponse<AiKnowledgeSourceItem> {
  summary?: {
    indexedCount: number;
    pendingCount: number;
    failedCount: number;
    totalChunks: number;
  };
}

export interface AdminProfileUpdatePayload {
  fullName: string;
  gender?: 'Male' | 'Female' | null;
}

export type AdminUserProfileResult = UserSummary;
