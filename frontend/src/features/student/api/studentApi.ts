import { apiRequest, encodePathSegment } from '../../../lib/api/client';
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
    apiRequest<UnitWithLessons[]>(`/subjects/${encodePathSegment(subjectId, 'subjectId')}/units`),

  getLesson: (lessonId: string) =>
    apiRequest<LessonDetail>(`/lessons/${encodePathSegment(lessonId, 'lessonId')}`),

  patchLessonProgress: (
    lessonId: string,
    payload: { status: LessonStatus; completionPercent: number },
  ) =>
    apiRequest<LessonProgressPatchResponse>(
      `/lessons/${encodePathSegment(lessonId, 'lessonId')}/progress`,
      {
        method: 'PATCH',
        body: payload,
      },
    ),

  getLessonSummary: (lessonId: string) =>
    apiRequest<LessonSummaryResponse>(
      `/lessons/${encodePathSegment(lessonId, 'lessonId')}/summary`,
    ),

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

  getExercise: (exerciseId: string) =>
    apiRequest<ExerciseDetail>(`/exercises/${encodePathSegment(exerciseId, 'exerciseId')}`),

  runCode: (payload: { language: string; sourceCode: string; stdin: string }) =>
    apiRequest<CodeRunResponse>('/code/run', { method: 'POST', body: payload }),

  submitExercise: (exerciseId: string, payload: { language: string; sourceCode: string }) =>
    apiRequest<ExerciseSubmissionResult>(
      `/exercises/${encodePathSegment(exerciseId, 'exerciseId')}/submit`,
      {
        method: 'POST',
        body: payload,
      },
    ),

  requestHint: (exerciseId: string) =>
    apiRequest<ExerciseHintResponse>(
      `/exercises/${encodePathSegment(exerciseId, 'exerciseId')}/hints`,
      { method: 'POST' },
    ),

  getSubmissions: (exerciseId: string) =>
    apiRequest<ExerciseSubmissionRecord[]>(
      `/exercises/${encodePathSegment(exerciseId, 'exerciseId')}/submissions`,
    ),

  getSubmissionReview: (exerciseId: string, submissionId: string) =>
    apiRequest<AiCodeReviewResponse>(
      `/exercises/${encodePathSegment(exerciseId, 'exerciseId')}/submissions/${encodePathSegment(submissionId, 'submissionId')}/review`,
    ),

  getQuizzes: (filters?: { unitId?: string; lessonId?: string }) =>
    apiRequest<AssessmentListItem[]>(`/quizzes${qs(filters ?? {})}`),

  getQuizDetail: (quizId: string) =>
    apiRequest<AssessmentDetail>(`/quizzes/${encodePathSegment(quizId, 'quizId')}`),

  startQuizAttempt: (quizId: string) =>
    apiRequest<StartedAssessmentAttempt>(
      `/quizzes/${encodePathSegment(quizId, 'quizId')}/attempts`,
      { method: 'POST' },
    ),

  saveQuizAnswers: (
    quizId: string,
    attemptId: string,
    answers: Array<{ questionId: string; selectedOptionId: string }>,
  ) =>
    apiRequest<void>(
      `/quizzes/${encodePathSegment(quizId, 'quizId')}/attempts/${encodePathSegment(attemptId, 'attemptId')}/answers`,
      {
        method: 'PUT',
        body: { answers },
      },
    ),

  submitQuizAttempt: (
    quizId: string,
    attemptId: string,
    answers: Array<{ questionId: string; selectedOptionId: string }>,
  ) =>
    apiRequest<AssessmentAttemptResult>(
      `/quizzes/${encodePathSegment(quizId, 'quizId')}/attempts/${encodePathSegment(attemptId, 'attemptId')}/submit`,
      {
        method: 'POST',
        body: { answers },
      },
    ),

  getQuizAttemptResult: (quizId: string, attemptId: string) =>
    apiRequest<AssessmentAttemptResult>(
      `/quizzes/${encodePathSegment(quizId, 'quizId')}/attempts/${encodePathSegment(attemptId, 'attemptId')}`,
    ),

  getMockExams: () => apiRequest<AssessmentListItem[]>('/mock-exams'),

  getMockExamDetail: (examId: string) =>
    apiRequest<AssessmentDetail>(`/mock-exams/${encodePathSegment(examId, 'examId')}`),

  startMockExamAttempt: (examId: string) =>
    apiRequest<StartedAssessmentAttempt>(
      `/mock-exams/${encodePathSegment(examId, 'examId')}/attempts`,
      { method: 'POST' },
    ),

  saveMockExamAnswers: (
    examId: string,
    attemptId: string,
    answers: Array<{ questionId: string; selectedOptionId: string }>,
  ) =>
    apiRequest<void>(
      `/mock-exams/${encodePathSegment(examId, 'examId')}/attempts/${encodePathSegment(attemptId, 'attemptId')}/answers`,
      {
        method: 'PUT',
        body: { answers },
      },
    ),

  submitMockExamAttempt: (
    examId: string,
    attemptId: string,
    answers: Array<{ questionId: string; selectedOptionId: string }>,
  ) =>
    apiRequest<AssessmentAttemptResult>(
      `/mock-exams/${encodePathSegment(examId, 'examId')}/attempts/${encodePathSegment(attemptId, 'attemptId')}/submit`,
      {
        method: 'POST',
        body: { answers },
      },
    ),

  getMockExamAttemptResult: (examId: string, attemptId: string) =>
    apiRequest<AssessmentAttemptResult>(
      `/mock-exams/${encodePathSegment(examId, 'examId')}/attempts/${encodePathSegment(attemptId, 'attemptId')}`,
    ),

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
    apiRequest<QuestionBankCheckResponse>(
      `/questions/${encodePathSegment(questionId, 'questionId')}/check`,
      {
        method: 'POST',
        body: { selectedOptionId },
      },
    ),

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
    apiRequest<CommunityPostDetail>(`/community/posts/${encodePathSegment(postId, 'postId')}`),

  updateCommunityPost: (
    postId: string,
    payload: { title: string; content: string; lessonId?: string | null },
  ) =>
    apiRequest<CommunityPostDetail>(`/community/posts/${encodePathSegment(postId, 'postId')}`, {
      method: 'PUT',
      body: payload,
    }),

  deleteCommunityPost: (postId: string) =>
    apiRequest<void>(`/community/posts/${encodePathSegment(postId, 'postId')}`, {
      method: 'DELETE',
    }),

  deleteCommunityAnswer: (postId: string, answerId: string) =>
    apiRequest<void>(
      `/community/posts/${encodePathSegment(postId, 'postId')}/answers/${encodePathSegment(answerId, 'answerId')}`,
      { method: 'DELETE' },
    ),

  reportCommunityContent: (postId: string, payload: { reason: string; answerId?: string }) =>
    apiRequest<{ reported: boolean }>(
      `/community/posts/${encodePathSegment(postId, 'postId')}/report`,
      {
        method: 'POST',
        body: payload,
      },
    ),

  createCommunityAnswer: (postId: string, content: string) =>
    apiRequest<CommunityAnswer>(
      `/community/posts/${encodePathSegment(postId, 'postId')}/answers`,
      {
        method: 'POST',
        body: { content },
      },
    ),

  markBestAnswer: (postId: string, answerId: string) =>
    apiRequest<{ postId: string; bestAnswerId: string }>(
      `/community/posts/${encodePathSegment(postId, 'postId')}/answers/${encodePathSegment(answerId, 'answerId')}/best`,
      {
        method: 'POST',
      },
    ),

  togglePostLike: (postId: string) =>
    apiRequest<{ postId: string; likedByMe: boolean; likesCount: number }>(
      `/community/posts/${encodePathSegment(postId, 'postId')}/like`,
      { method: 'POST' },
    ),

  toggleAnswerLike: (postId: string, answerId: string) =>
    apiRequest<{ answerId: string; likedByMe: boolean; likesCount: number }>(
      `/community/posts/${encodePathSegment(postId, 'postId')}/answers/${encodePathSegment(answerId, 'answerId')}/like`,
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
