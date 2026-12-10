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
  subjectTitle: string;
  completedLessons: number;
  totalLessons: number;
  completionPercent: number;
}

export interface ParentAssessmentScoreItem {
  id: string;
  kind: 'quiz' | 'mockExam';
  title: string;
  score: number;
  maxScore: number;
  countedScore: number;
  submittedAt: string;
}

export interface ParentWeakTopicItem {
  lessonId: string;
  lessonTitle: string;
  unitTitle: string;
  accuracyPercent: number;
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
}
