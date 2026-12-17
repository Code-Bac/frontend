import { useMemo } from 'react';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../app/providers/AuthProvider';
import { studentApi } from '../api/studentApi';
import type { LessonStatus, ProfileUpdatePayload, UnitWithLessons } from '../types';

export const studentKeys = {
  all: ['student'] as const,
  linkingCode: () => [...studentKeys.all, 'linkingCode'] as const,
  subjects: () => [...studentKeys.all, 'subjects'] as const,
  subjectUnits: (subjectId: string) => [...studentKeys.all, 'subjectUnits', subjectId] as const,
  lesson: (lessonId: string) => [...studentKeys.all, 'lesson', lessonId] as const,
  lessonSummary: (lessonId: string) => [...studentKeys.all, 'lessonSummary', lessonId] as const,
  tutorHistory: (lessonId?: string) =>
    [...studentKeys.all, 'tutorHistory', lessonId ?? 'all'] as const,
  exercise: (exerciseId: string) => [...studentKeys.all, 'exercise', exerciseId] as const,
  submissions: (exerciseId: string) => [...studentKeys.all, 'submissions', exerciseId] as const,
  review: (exerciseId: string, submissionId: string) =>
    [...studentKeys.all, 'review', exerciseId, submissionId] as const,
  quizzes: (unitId?: string) => [...studentKeys.all, 'quizzes', unitId ?? 'all'] as const,
  quizDetail: (quizId: string) => [...studentKeys.all, 'quizDetail', quizId] as const,
  quizResult: (quizId: string, attemptId: string) =>
    [...studentKeys.all, 'quizResult', quizId, attemptId] as const,
  mockExams: () => [...studentKeys.all, 'mockExams'] as const,
  mockExamDetail: (examId: string) => [...studentKeys.all, 'mockExamDetail', examId] as const,
  mockExamResult: (examId: string, attemptId: string) =>
    [...studentKeys.all, 'mockExamResult', examId, attemptId] as const,
  questionBank: (filters: Record<string, string | number | undefined>) =>
    [...studentKeys.all, 'questionBank', filters] as const,
  progress: () => [...studentKeys.all, 'progress'] as const,
  weakTopics: () => [...studentKeys.all, 'weakTopics'] as const,
  recommendations: () => [...studentKeys.all, 'recommendations'] as const,
  gamificationMe: () => [...studentKeys.all, 'gamificationMe'] as const,
  badges: () => [...studentKeys.all, 'badges'] as const,
  pointsHistory: (page: number) => [...studentKeys.all, 'pointsHistory', page] as const,
  leaderboard: (board: 'allTime' | 'weekly') => [...studentKeys.all, 'leaderboard', board] as const,
  communityPostsAll: () => [...studentKeys.all, 'communityPosts'] as const,
  communityPosts: (filters: Record<string, string | number | undefined>) =>
    [...studentKeys.all, 'communityPosts', filters] as const,
  communityPost: (postId: string) => [...studentKeys.all, 'communityPost', postId] as const,
  glossary: (page: number, pageSize: number) =>
    [...studentKeys.all, 'glossary', page, pageSize] as const,
  search: (q: string) => [...studentKeys.all, 'search', q] as const,
};

export function useLinkingCodeQuery() {
  return useQuery({
    queryKey: studentKeys.linkingCode(),
    queryFn: studentApi.getLinkingCode,
  });
}

export function useSubjectsQuery() {
  return useQuery({
    queryKey: studentKeys.subjects(),
    queryFn: studentApi.getSubjects,
  });
}

export function useSubjectUnitsQuery(subjectId: string) {
  return useQuery({
    queryKey: studentKeys.subjectUnits(subjectId),
    queryFn: () => studentApi.getSubjectUnits(subjectId),
    enabled: Boolean(subjectId),
  });
}

export function useAllCurriculumUnitsQuery() {
  const subjectsQuery = useSubjectsQuery();
  const subjects = subjectsQuery.data ?? [];
  const unitQueries = useQueries({
    queries: subjects.map((sub) => ({
      queryKey: studentKeys.subjectUnits(sub.id),
      queryFn: () => studentApi.getSubjectUnits(sub.id),
      enabled: Boolean(sub.id),
    })),
  });

  const units = useMemo<UnitWithLessons[]>(
    () => unitQueries.flatMap((q) => q.data ?? []).sort((a, b) => a.unitNumber - b.unitNumber),
    [unitQueries],
  );

  return {
    subjects,
    units,
    isLoading: subjectsQuery.isLoading || unitQueries.some((q) => q.isLoading),
    isError: subjectsQuery.isError || unitQueries.some((q) => q.isError),
    refetch: () => {
      void subjectsQuery.refetch();
      unitQueries.forEach((q) => {
        void q.refetch();
      });
    },
  };
}

export function useLessonQuery(lessonId: string) {
  return useQuery({
    queryKey: studentKeys.lesson(lessonId),
    queryFn: () => studentApi.getLesson(lessonId),
    enabled: Boolean(lessonId),
  });
}

export function usePatchLessonProgressMutation(lessonId: string) {
  const qc = useQueryClient();
  const { updateUser } = useAuth();
  return useMutation({
    mutationFn: (payload: { status: LessonStatus; completionPercent: number }) =>
      studentApi.patchLessonProgress(lessonId, payload),
    onSuccess: (res) => {
      updateUser({ totalPoints: res.totalPoints, isFirstLogin: false });
      void qc.invalidateQueries({ queryKey: studentKeys.lesson(lessonId) });
      void qc.invalidateQueries({ queryKey: studentKeys.subjects() });
      void qc.invalidateQueries({ queryKey: studentKeys.all });
    },
  });
}

export function useProgressOverviewQuery() {
  return useQuery({
    queryKey: studentKeys.progress(),
    queryFn: studentApi.getProgressOverview,
  });
}

export function useWeakTopicsQuery() {
  return useQuery({
    queryKey: studentKeys.weakTopics(),
    queryFn: studentApi.getWeakTopics,
  });
}

export function useRecommendationsQuery() {
  return useQuery({
    queryKey: studentKeys.recommendations(),
    queryFn: studentApi.getRecommendations,
  });
}

export function useGamificationMeQuery() {
  return useQuery({
    queryKey: studentKeys.gamificationMe(),
    queryFn: studentApi.getGamificationMe,
  });
}

export function useGlossaryQuery(page = 1, pageSize = 12) {
  return useQuery({
    queryKey: studentKeys.glossary(page, pageSize),
    queryFn: () => studentApi.getGlossary({ page, pageSize }),
  });
}

export function useUpdateProfileMutation() {
  const qc = useQueryClient();
  const { updateUser } = useAuth();
  return useMutation({
    mutationFn: (payload: ProfileUpdatePayload) => studentApi.updateProfile(payload),
    onSuccess: (updated) => {
      updateUser(updated);
      void qc.invalidateQueries({ queryKey: studentKeys.all });
    },
  });
}
