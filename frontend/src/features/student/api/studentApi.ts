import { apiRequest } from '../../../lib/api/client';
import type { UserSummary } from '../../../lib/api/types';
import type {
  AiCodeReviewResponse,
  AiTutorMessage,
  AiTutorSource,
  AssessmentAttemptResult,
  AssessmentDetail,
  AssessmentListItem,
  BadgeDefinition,
  CodeRunResponse,
  CommunityAnswer,
  CommunityPostDetail,
  ExerciseDetail,
  ExerciseHintResponse,
  ExerciseSubmissionRecord,
  ExerciseSubmissionResult,
  GamificationOverview,
  GlobalSearchResponse,
  LeaderboardResponse,
  LessonDetail,
  LessonProgressPatchResponse,
  LessonStatus,
  LessonSummaryResponse,
  LinkingCodeResponse,
  PagedCommunityPosts,
  PagedGlossaryTerms,
  PagedPointsHistory,
  PagedQuestions,
  ProfileUpdatePayload,
  ProgressOverview,
  QuestionBankCheckResponse,
  RecommendationItem,
  StartedAssessmentAttempt,
  SubjectSummary,
  UnitWithLessons,
  WeakTopicItem,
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

export const studentApi = {
  getLinkingCode: () => apiRequest<LinkingCodeResponse>('/users/me/linking-code'),

  updateProfile: (payload: ProfileUpdatePayload) =>
    apiRequest<UserSummary>('/users/profile', { method: 'PUT', body: payload }),

  changePassword: (payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => apiRequest<void>('/auth/change-password', { method: 'POST', body: payload }),

  deleteAccount: () => apiRequest<void>('/users/me', { method: 'DELETE' }),

  getSubjects: () => apiRequest<SubjectSummary[]>('/subjects'),

  getSubjectUnits: (subjectId: string) =>
    apiRequest<UnitWithLessons[]>(`/subjects/${subjectId}/units`),

  getLesson: (lessonId: string) => apiRequest<LessonDetail>(`/lessons/${lessonId}`),

  patchLessonProgress: (
    lessonId: string,
    payload: { status: LessonStatus; completionPercent: number },
  ) =>
    apiRequest<LessonProgressPatchResponse>(`/lessons/${lessonId}/progress`, {
      method: 'PATCH',
      body: payload,
    }),

  getLessonSummary: (lessonId: string) =>
    apiRequest<LessonSummaryResponse>(`/lessons/${lessonId}/summary`),

  getTutorHistory: (lessonId?: string) =>
    apiRequest<AiTutorMessage[]>(`/ai/tutor/history${qs({ lessonId })}`),

  askTutor: (payload: {
    message: string;
    lessonId?: string | null;
    mode?: 'default' | 'socratic';
  }) =>
    apiRequest<{ answer: string; outOfScope: boolean; sources: AiTutorSource[] }>('/ai/tutor', {
      method: 'POST',
      body: payload,
    }),

  getExercise: (exerciseId: string) => apiRequest<ExerciseDetail>(`/exercises/${exerciseId}`),

  runCode: (payload: { language: string; sourceCode: string; stdin: string }) =>
    apiRequest<CodeRunResponse>('/code/run', { method: 'POST', body: payload }),

  submitExercise: (exerciseId: string, payload: { language: string; sourceCode: string }) =>
    apiRequest<ExerciseSubmissionResult>(`/exercises/${exerciseId}/submit`, {
      method: 'POST',
      body: payload,
    }),

  requestHint: (exerciseId: string) =>
    apiRequest<ExerciseHintResponse>(`/exercises/${exerciseId}/hints`, { method: 'POST' }),

  getSubmissions: (exerciseId: string) =>
    apiRequest<ExerciseSubmissionRecord[]>(`/exercises/${exerciseId}/submissions`),

  getSubmissionReview: (exerciseId: string, submissionId: string) =>
    apiRequest<AiCodeReviewResponse>(`/exercises/${exerciseId}/submissions/${submissionId}/review`),

  getQuizzes: (filters?: { unitId?: string; lessonId?: string }) =>
    apiRequest<AssessmentListItem[]>(`/quizzes${qs(filters ?? {})}`),

  getQuizDetail: (quizId: string) => apiRequest<AssessmentDetail>(`/quizzes/${quizId}`),

  startQuizAttempt: (quizId: string) =>
    apiRequest<StartedAssessmentAttempt>(`/quizzes/${quizId}/attempts`, { method: 'POST' }),

  saveQuizAnswers: (
    quizId: string,
    attemptId: string,
    answers: Array<{ questionId: string; selectedOptionId: string }>,
  ) =>
    apiRequest<void>(`/quizzes/${quizId}/attempts/${attemptId}/answers`, {
      method: 'PUT',
      body: { answers },
    }),

  submitQuizAttempt: (
    quizId: string,
    attemptId: string,
    answers: Array<{ questionId: string; selectedOptionId: string }>,
  ) =>
    apiRequest<AssessmentAttemptResult>(`/quizzes/${quizId}/attempts/${attemptId}/submit`, {
      method: 'POST',
      body: { answers },
    }),

  getQuizAttemptResult: (quizId: string, attemptId: string) =>
    apiRequest<AssessmentAttemptResult>(`/quizzes/${quizId}/attempts/${attemptId}`),

  getMockExams: () => apiRequest<AssessmentListItem[]>('/mock-exams'),

  getMockExamDetail: (examId: string) => apiRequest<AssessmentDetail>(`/mock-exams/${examId}`),

  startMockExamAttempt: (examId: string) =>
    apiRequest<StartedAssessmentAttempt>(`/mock-exams/${examId}/attempts`, { method: 'POST' }),

  saveMockExamAnswers: (
    examId: string,
    attemptId: string,
    answers: Array<{ questionId: string; selectedOptionId: string }>,
  ) =>
    apiRequest<void>(`/mock-exams/${examId}/attempts/${attemptId}/answers`, {
      method: 'PUT',
      body: { answers },
    }),

  submitMockExamAttempt: (
    examId: string,
    attemptId: string,
    answers: Array<{ questionId: string; selectedOptionId: string }>,
  ) =>
    apiRequest<AssessmentAttemptResult>(`/mock-exams/${examId}/attempts/${attemptId}/submit`, {
      method: 'POST',
      body: { answers },
    }),

  getMockExamAttemptResult: (examId: string, attemptId: string) =>
    apiRequest<AssessmentAttemptResult>(`/mock-exams/${examId}/attempts/${attemptId}`),

  getQuestionBank: (params: {
    search?: string;
    unitId?: string;
    lessonId?: string;
    difficulty?: string;
    type?: string;
    page?: number;
    pageSize?: number;
  }) => apiRequest<PagedQuestions>(`/questions${qs(params)}`),

  checkQuestionAnswer: (questionId: string, selectedOptionId: string) =>
    apiRequest<QuestionBankCheckResponse>(`/questions/${questionId}/check`, {
      method: 'POST',
      body: { selectedOptionId },
    }),

  getProgressOverview: () => apiRequest<ProgressOverview>('/progress/overview'),

  getWeakTopics: () => apiRequest<WeakTopicItem[]>('/progress/weak-topics'),

  getRecommendations: () => apiRequest<RecommendationItem[]>('/recommendations'),

  getGamificationMe: () => apiRequest<GamificationOverview>('/gamification/me'),

  getBadges: () => apiRequest<BadgeDefinition[]>('/gamification/badges'),

  getPointsHistory: (page: number, pageSize = 8) =>
    apiRequest<PagedPointsHistory>(`/gamification/points-history${qs({ page, pageSize })}`),

  getLeaderboard: (board: 'allTime' | 'weekly') =>
    apiRequest<LeaderboardResponse>(`/gamification/leaderboard${qs({ board })}`),

  getCommunityPosts: (params: {
    lessonId?: string;
    search?: string;
    status?: 'all' | 'unanswered' | 'solved';
    sort?: 'latest' | 'popular';
    page?: number;
    pageSize?: number;
  }) => apiRequest<PagedCommunityPosts>(`/community/posts${qs(params)}`),

  createCommunityPost: (payload: { title: string; content: string; lessonId?: string | null }) =>
    apiRequest<CommunityPostDetail>('/community/posts', { method: 'POST', body: payload }),

  getCommunityPostDetail: (postId: string) =>
    apiRequest<CommunityPostDetail>(`/community/posts/${postId}`),

  updateCommunityPost: (
    postId: string,
    payload: { title: string; content: string; lessonId?: string | null },
  ) =>
    apiRequest<CommunityPostDetail>(`/community/posts/${postId}`, {
      method: 'PUT',
      body: payload,
    }),

  deleteCommunityPost: (postId: string) =>
    apiRequest<void>(`/community/posts/${postId}`, { method: 'DELETE' }),

  deleteCommunityAnswer: (postId: string, answerId: string) =>
    apiRequest<void>(`/community/posts/${postId}/answers/${answerId}`, { method: 'DELETE' }),

  reportCommunityContent: (postId: string, payload: { reason: string; answerId?: string }) =>
    apiRequest<{ reported: boolean }>(`/community/posts/${postId}/report`, {
      method: 'POST',
      body: payload,
    }),

  createCommunityAnswer: (postId: string, content: string) =>
    apiRequest<CommunityAnswer>(`/community/posts/${postId}/answers`, {
      method: 'POST',
      body: { content },
    }),

  markBestAnswer: (postId: string, answerId: string) =>
    apiRequest<{ postId: string; bestAnswerId: string }>(
      `/community/posts/${postId}/answers/${answerId}/best`,
      {
        method: 'POST',
      },
    ),

  togglePostLike: (postId: string) =>
    apiRequest<{ postId: string; likedByMe: boolean; likesCount: number }>(
      `/community/posts/${postId}/like`,
      { method: 'POST' },
    ),

  toggleAnswerLike: (postId: string, answerId: string) =>
    apiRequest<{ answerId: string; likedByMe: boolean; likesCount: number }>(
      `/community/posts/${postId}/answers/${answerId}/like`,
      { method: 'POST' },
    ),

  getGlossary: (params?: {
    search?: string;
    lessonId?: string;
    page?: number;
    pageSize?: number;
  }) => apiRequest<PagedGlossaryTerms>(`/glossary${qs(params ?? {})}`),

  globalSearch: (q: string, limit = 5) =>
    apiRequest<GlobalSearchResponse>(`/search${qs({ q, limit })}`),
};
