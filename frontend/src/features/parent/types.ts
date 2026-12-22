import type { BadgeLevel } from '../student/types';

export interface LinkedStudentSummary {
  studentId: string;
  fullName: string;
  avatarKey?: string;
  badgeLevel: BadgeLevel;
  totalPoints: number;
  currentStreak: number;
  overallCompletionPercent: number;
  linkedAt?: string;
}

export interface ParentUnitProgressItem {
  unitId: string;
  unitTitle: string;
  unitTitleAr?: string;
  subjectTitle: string;
  subjectTitleAr?: string;
  completedLessons: number;
  totalLessons: number;
  completionPercent: number;
}

export interface ParentAssessmentScoreItem {
  id: string;
  kind: 'quiz' | 'mockExam';
  title: string;
  titleAr?: string;
  score: number;
  maxScore: number;
  countedScore: number;
  submittedAt: string;
}

export interface ParentWeakTopicItem {
  lessonId: string;
  lessonTitle: string;
  lessonTitleAr?: string;
  unitTitle: string;
  unitTitleAr?: string;
  accuracyPercent: number;
}

export interface ParentCompletedLessonItem {
  lessonId: string;
  lessonTitle: string;
  lessonTitleAr?: string;
  unitTitle: string;
  unitTitleAr?: string;
  completedAt: string;
}

export interface ParentExerciseStatusItem {
  exerciseId: string;
  title: string;
  titleAr?: string;
  lessonTitle: string;
  lessonTitleAr?: string;
  status: 'Solved' | 'Attempted' | 'NotStarted';
}

export interface ParentWeeklySummary {
  thisWeekLessons: number;
  prevWeekLessons: number;
  thisWeekPoints: number;
  prevWeekPoints: number;
  thisWeekAssessments: number;
  avgScorePercent: number | null;
  periodStart: string;
  periodEnd: string;
}

export interface ParentStudentDashboard {
  student: LinkedStudentSummary;
  overallCompletionPercent: number;
  completedLessonsCount: number;
  totalLessonsCount: number;
  totalPoints: number;
  badgeLevel: BadgeLevel;
  streak: { current: number; longest: number };
  units: ParentUnitProgressItem[];
  assessmentsHistory: ParentAssessmentScoreItem[];
  weakTopics: ParentWeakTopicItem[];
  lastActiveAt?: string | null;
  completedLessons?: ParentCompletedLessonItem[];
  exerciseProgress?: ParentExerciseStatusItem[];
  weeklySummary?: ParentWeeklySummary;
}
