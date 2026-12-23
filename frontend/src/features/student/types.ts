import type { PaginatedResponse, UserSummary } from '../../lib/api/types';

export type LessonStatus = 'NotStarted' | 'InProgress' | 'Completed';
export type ExerciseStatus = 'NotStarted' | 'Attempted' | 'Solved';
export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';
export type QuestionType = 'MultipleChoice' | 'TrueFalse';
export type ScorePolicy = 'Highest' | 'Latest';
export type BadgeLevel = 'Starter' | 'Bronze' | 'Silver' | 'Gold' | 'Platinum';

export interface LinkingCodeResponse {
  code: string;
  used: boolean;
  linkedParentName?: string | null;
}

export interface SubjectSummary {
  id: string;
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
  termLabel: string;
  grade?: string;
  totalUnits: number;
  totalLessons: number;
  completedLessons: number;
  completionPercent: number;
  firstLessonId: string;
}

export interface LessonListItem {
  id: string;
  title: string;
  titleAr: string;
  orderIndex: number;
  estimatedMinutes: number;
  textbookPage: string;
  status: LessonStatus;
  completionPercent: number;
  hasExercises: boolean;
  exerciseCount: number;
  solvedExerciseCount: number;
  hasQuiz: boolean;
  quizId: string | null;
  firstExerciseId: string | null;
}

export interface UnitWithLessons {
  id: string;
  subjectId: string;
  unitNumber: number;
  title: string;
  titleAr: string;
  totalLessons: number;
  completedLessons: number;
  completionPercent: number;
  lessons: LessonListItem[];
}

export interface GlossaryTermDto {
  id: string;
  termEn: string;
  termAr: string;
  definitionEn: string;
  definitionAr: string;
  lessonId?: string | null;
}

export interface LessonExerciseBrief {
  id: string;
  title: string;
  difficulty: DifficultyLevel;
  status: ExerciseStatus;
  submissionsUsed: number;
  maxSubmissions: number;
}

export interface LessonResource {
  id: string;
  resourceType: 'video' | 'diagram' | 'file';
  title: string;
  url: string;
  caption?: string;
}

export interface LessonDetail {
  id: string;
  unitId: string;
  unitTitle: string;
  subjectId: string;
  subjectTitle: string;
  title: string;
  titleAr: string;
  estimatedMinutes: number;
  textbookReference: string;
  contentMarkdown: string;
  status: LessonStatus;
  completionPercent: number;
  hasExercises: boolean;
  canMarkComplete: boolean;
  previousLessonId: string | null;
  nextLessonId: string | null;
  resources: LessonResource[];
  glossaryTerms: GlossaryTermDto[];
  exercises: LessonExerciseBrief[];
  quiz: {
    id: string;
    title: string;
    questionCount: number;
    attemptsUsed: number;
    maxAttempts: number;
    locked: boolean;
  } | null;
}

export interface LessonProgressPatchResponse {
  status: LessonStatus;
  completionPercent: number;
  pointsAwarded: number;
  totalPoints: number;
  newBadge: BadgeLevel | null;
}

export interface LessonSummaryResponse {
  lessonId: string;
  title: string;
  summaryMarkdown: string;
  keyTakeaways: string[];
}

export interface AiTutorSource {
  sourceType: 'Lesson' | 'Glossary' | 'Exercise';
  sourceId: string;
  title: string;
}

export interface AiTutorMessage {
  id: string;
  role: 'student' | 'assistant';
  content: string;
  lessonId?: string | null;
  outOfScope?: boolean;
  sources?: AiTutorSource[];
  createdAt: string;
}

export interface VisibleTestCase {
  id: string;
  input: string;
  expectedOutput: string;
  description?: string;
}

export interface ExerciseDetail {
  id: string;
  lessonId: string;
  lessonTitle: string;
  title: string;
  difficulty: DifficultyLevel;
  statementMarkdown: string;
  language: string;
  starterCode: string;
  status: ExerciseStatus;
  submissionsUsed: number;
  maxSubmissions: number;
  hintsUsed: number;
  maxHints: number;
  hints: string[];
  visibleTestCases: VisibleTestCase[];
  totalTestCount: number;
  solutionCode: string | null;
  lastSubmissionId: string | null;
}

export interface CodeRunResponse {
  status: 'Accepted' | 'RuntimeError' | 'TimeLimitExceeded';
  stdout: string;
  stderr: string;
  timeMs: number;
}

export interface ExerciseSubmissionResult {
  submissionId: string;
  attemptNo: number;
  attemptsRemaining: number;
  status: ExerciseStatus;
  passedTests: number;
  totalTests: number;
  visibleResults: Array<{
    testCaseId: string;
    passed: boolean;
    actualOutput: string;
  }>;
  flaggedLine?: number | null;
  errorExplanation?: string | null;
  pointsAwarded: number;
  totalPoints: number;
  solutionCode: string | null;
  aiReview: {
    status: 'pending' | 'completed' | 'unavailable';
  } | null;
}

export interface ExerciseSubmissionRecord {
  id: string;
  attemptNo: number;
  status: ExerciseStatus;
  passedTests: number;
  totalTests: number;
  submittedAt: string;
  sourceCode: string;
}

export interface AiCodeReviewResponse {
  submissionId: string;
  status: 'pending' | 'completed' | 'unavailable';
  whatWentWell: string[];
  howToImprove: string[];
}

export interface ExerciseHintResponse {
  hintIndex: number;
  hintsUsed: number;
  maxHints: number;
  hintText: string;
}

export interface AssessmentListItem {
  id: string;
  title: string;
  unitId: string;
  unitTitle: string;
  lessonId?: string;
  lessonTitle?: string;
  questionCount: number;
  durationMinutes?: number;
  attemptsUsed: number;
  maxAttempts: number;
  countedScore: number | null;
  maxScore: number;
  scorePolicy: ScorePolicy;
  locked: boolean;
}

export interface AssessmentQuestionItem {
  id: string;
  questionText: string;
  questionType: QuestionType;
  topicTitle: string;
  options: Array<{ id: string; optionText: string }>;
}

export interface AssessmentDetail {
  id: string;
  kind: 'quiz' | 'mockExam';
  title: string;
  unitTitle: string;
  lessonTitle?: string;
  questionCount: number;
  durationMinutes?: number;
  attemptsUsed: number;
  maxAttempts: number;
  countedScore: number | null;
  maxScore: number;
  scorePolicy: ScorePolicy;
  locked: boolean;
  latestAttemptId?: string | null;
  attemptsHistory?: Array<{
    attemptId: string;
    attemptNo: number;
    score: number;
    maxScore: number;
    submittedAt: string;
  }>;
  rules: string[];
}

export interface StartedAssessmentAttempt {
  attemptId: string;
  assessmentId: string;
  kind: 'quiz' | 'mockExam';
  title: string;
  attemptNo: number;
  durationMinutes?: number;
  startedAt: string;
  expiresAt?: string | null;
  questions: AssessmentQuestionItem[];
  savedAnswers: Record<string, string>;
}

export interface WeakTopicItem {
  unitId: string;
  unitTitle: string;
  lessonId: string;
  lessonTitle: string;
  accuracyPercent: number;
}

export interface RecommendationItem {
  lessonId: string;
  lessonTitle: string;
  unitTitle: string;
  reason: string;
}

export interface AssessmentAttemptResult {
  attemptId: string;
  assessmentId: string;
  kind: 'quiz' | 'mockExam';
  title: string;
  score: number;
  maxScore: number;
  countedScore: number;
  scorePolicy: ScorePolicy;
  attemptNo: number;
  attemptsRemaining: number;
  pointsAwarded: number;
  totalPoints: number;
  newBadge: BadgeLevel | null;
  submittedAt: string;
  questions: Array<{
    questionId: string;
    questionText: string;
    chosenOptionId: string | null;
    chosenOptionText: string | null;
    correctOptionId: string;
    correctOptionText: string;
    correct: boolean;
    explanation: string;
  }>;
  topicBreakdown?: Array<{
    topicTitle: string;
    correct: number;
    total: number;
  }>;
  weakTopics: WeakTopicItem[];
  recommendationsStatus: 'available' | 'unavailable';
  recommendations: RecommendationItem[];
}

export interface QuestionBankItem {
  id: string;
  lessonId: string;
  lessonTitle: string;
  unitId: string;
  unitTitle: string;
  questionText: string;
  questionType: QuestionType;
  difficulty: DifficultyLevel;
  textbookReference: string;
  options: Array<{ id: string; optionText: string }>;
}

export interface QuestionBankCheckResponse {
  questionId: string;
  selectedOptionId: string;
  correct: boolean;
  correctOptionId: string;
  explanation: string;
}

export interface ProgressOverview {
  overallCompletionPercent: number;
  completedLessonsCount: number;
  totalLessonsCount: number;
  totalPoints: number;
  streak: { current: number; longest: number };
  lastOpenedLesson: {
    lessonId: string;
    lessonTitle: string;
    unitId: string;
    unitTitle: string;
    subjectTitle: string;
    completionPercent: number;
    lastUpdated: string;
  } | null;
  units: Array<{
    unitId: string;
    unitTitle: string;
    subjectTitle: string;
    completedLessons: number;
    totalLessons: number;
    completionPercent: number;
  }>;
  strongTopics: Array<{
    lessonId: string;
    lessonTitle: string;
    unitTitle: string;
    accuracyPercent: number;
  }>;
  assessmentsHistory: Array<{
    id: string;
    assessmentId: string;
    kind: 'quiz' | 'mockExam';
    title: string;
    score: number;
    maxScore: number;
    countedScore: number;
    submittedAt: string;
  }>;
}

export interface BadgeDefinition {
  level: Exclude<BadgeLevel, 'Starter'>;
  name: string;
  thresholdPoints: number;
  earned: boolean;
  earnedAt?: string | null;
}

export interface PointsTransactionItem {
  id: string;
  reason: string;
  points: number;
  createdAt: string;
}

export interface GamificationOverview {
  totalPoints: number;
  currentBadge: BadgeLevel;
  nextBadge: Exclude<BadgeLevel, 'Starter'> | null;
  nextThresholdPoints: number | null;
  pointsToNext: number;
  progressToNextPercent: number;
  streak: { current: number; longest: number };
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  fullName: string;
  avatarKey: string;
  badgeLevel: BadgeLevel;
  totalPoints: number;
  isCurrentUser: boolean;
}

export interface LeaderboardResponse {
  board: 'allTime' | 'weekly';
  optedIn: boolean;
  windowLabel: string;
  entries: LeaderboardEntry[];
  callerRow: LeaderboardEntry | null;
}

export interface CommunityAnswer {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatarKey: string;
  content: string;
  isBestAnswer: boolean;
  createdAt: string;
  likesCount?: number;
  likedByMe?: boolean;
}

export interface CommunityCodeSnippet {
  language: string;
  code: string;
}

export interface CommunityBestAnswerPreview {
  authorName: string;
  authorAvatarKey: string;
  content: string;
}

export interface CommunityTopHelper {
  authorId: string;
  authorName: string;
  authorAvatarKey: string;
  solvedCount: number;
}

export interface CommunityFeedSummary {
  totalQuestions: number;
  solvedQuestions: number;
  topHelpers: CommunityTopHelper[];
}

export interface CommunityPostSummary {
  id: string;
  title: string;
  lessonId: string | null;
  lessonTitle: string | null;
  lessonTitleAr?: string | null;
  authorId: string;
  authorName: string;
  authorAvatarKey: string;
  createdAt: string;
  answerCount: number;
  hasBestAnswer: boolean;
  contentExcerpt?: string;
  codeSnippet?: CommunityCodeSnippet | null;
  likesCount?: number;
  likedByMe?: boolean;
  bestAnswerPreview?: CommunityBestAnswerPreview | null;
}

export interface CommunityPostDetail extends CommunityPostSummary {
  content: string;
  bestAnswerId: string | null;
  reportedByMe?: boolean;
  answers: CommunityAnswer[];
}

export interface GlobalSearchResponse {
  lessons: Array<{
    id: string;
    title: string;
    unitId: string;
    unitTitle: string;
    subjectTitle: string;
    status: LessonStatus;
  }>;
  glossary: GlossaryTermDto[];
  exercises: Array<{
    id: string;
    title: string;
    lessonId: string;
    lessonTitle: string;
    difficulty: DifficultyLevel;
    status: ExerciseStatus;
  }>;
}

export type PagedPointsHistory = PaginatedResponse<PointsTransactionItem>;
export type PagedCommunityPosts = PaginatedResponse<CommunityPostSummary> & {
  summary?: CommunityFeedSummary;
};
export type PagedQuestions = PaginatedResponse<QuestionBankItem>;
export type PagedGlossaryTerms = PaginatedResponse<GlossaryTermDto>;
export type ProfileUpdatePayload = Omit<
  Partial<
    Pick<
      UserSummary,
      | 'fullName'
      | 'gender'
      | 'leaderboardOptIn'
      | 'avatarKey'
      | 'governorateId'
      | 'cityId'
      | 'schoolName'
      | 'grade'
    >
  >,
  never
> & {
  studyType?: 'General' | 'Azhar' | null;
};
