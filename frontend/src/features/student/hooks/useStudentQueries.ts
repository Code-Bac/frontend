import { useMemo } from 'react';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../app/providers/AuthProvider';
import { studentApi } from '../api/studentApi';
import type { LessonStatus, ProfileUpdatePayload, UnitWithLessons } from '../types';
import { filterSubjectsByGrade, normalizeStudentGrade } from '../utils/gradeScope';

const CURRICULUM_STALE_TIME = 5 * 60_000;
const LESSON_STALE_TIME = 2 * 60_000;
const PROGRESS_STALE_TIME = 60_000;

export const studentKeys = {
  all: ['student'] as const,
  linkingCode: () => [...studentKeys.all, 'linkingCode'] as const,
  subjects: (grade = 'all') => [...studentKeys.all, 'subjects', grade] as const,
  subjectUnits: (subjectId: string, grade = 'all') =>
    [...studentKeys.all, 'subjectUnits', grade, subjectId] as const,
  lesson: (lessonId: string, grade = 'all') =>
    [...studentKeys.all, 'lesson', grade, lessonId] as const,
  lessonSummary: (lessonId: string) => [...studentKeys.all, 'lessonSummary', lessonId] as const,
  tutorHistory: (lessonId?: string) =>
    [...studentKeys.all, 'tutorHistory', lessonId ?? 'all'] as const,
  exercise: (exerciseId: string, grade = 'all') =>
    [...studentKeys.all, 'exercise', grade, exerciseId] as const,
  submissions: (exerciseId: string) => [...studentKeys.all, 'submissions', exerciseId] as const,
  review: (exerciseId: string, submissionId: string) =>
    [...studentKeys.all, 'review', exerciseId, submissionId] as const,
  quizzes: (unitId?: string, grade = 'all') =>
    [...studentKeys.all, 'quizzes', grade, unitId ?? 'all'] as const,
  quizDetail: (quizId: string, grade = 'all') =>
    [...studentKeys.all, 'quizDetail', grade, quizId] as const,
  quizResult: (quizId: string, attemptId: string, grade = 'all') =>
    [...studentKeys.all, 'quizResult', grade, quizId, attemptId] as const,
  mockExams: (grade = 'all') => [...studentKeys.all, 'mockExams', grade] as const,
  mockExamDetail: (examId: string, grade = 'all') =>
    [...studentKeys.all, 'mockExamDetail', grade, examId] as const,
  mockExamResult: (examId: string, attemptId: string, grade = 'all') =>
    [...studentKeys.all, 'mockExamResult', grade, examId, attemptId] as const,
  questionBank: (filters: Record<string, string | number | undefined>, grade = 'all') =>
    [...studentKeys.all, 'questionBank', grade, filters] as const,
  progress: (grade = 'all') => [...studentKeys.all, 'progress', grade] as const,
  weakTopics: (grade = 'all') => [...studentKeys.all, 'weakTopics', grade] as const,
  recommendations: (grade = 'all') => [...studentKeys.all, 'recommendations', grade] as const,
  gamificationMe: () => [...studentKeys.all, 'gamificationMe'] as const,
  badges: () => [...studentKeys.all, 'badges'] as const,
  pointsHistory: (page: number) => [...studentKeys.all, 'pointsHistory', page] as const,
  leaderboard: (board: 'allTime' | 'weekly') => [...studentKeys.all, 'leaderboard', board] as const,
  communityPostsAll: () => [...studentKeys.all, 'communityPosts'] as const,
  communityPosts: (filters: Record<string, string | number | undefined>) =>
    [...studentKeys.all, 'communityPosts', filters] as const,
  communityPost: (postId: string) => [...studentKeys.all, 'communityPost', postId] as const,
  glossary: (page: number, pageSize: number, grade = 'all') =>
    [...studentKeys.all, 'glossary', grade, page, pageSize] as const,
  search: (q: string, grade = 'all') => [...studentKeys.all, 'search', grade, q] as const,
};

export function useStudentGradeKey(): string {
  const { user } = useAuth();
  return normalizeStudentGrade(user?.grade) ?? 'all';
}

export function useLinkingCodeQuery() {
  return useQuery({
    queryKey: studentKeys.linkingCode(),
    queryFn: studentApi.getLinkingCode,
  });
}

export function useSubjectsQuery() {
  const { user } = useAuth();
  const gradeKey = normalizeStudentGrade(user?.grade) ?? 'all';
  return useQuery({
    queryKey: studentKeys.subjects(gradeKey),
    queryFn: studentApi.getSubjects,
    staleTime: CURRICULUM_STALE_TIME,
    select: (subjects) => filterSubjectsByGrade(subjects, user?.grade),
  });
}

export function useSubjectUnitsQuery(subjectId: string) {
  const gradeKey = useStudentGradeKey();
  return useQuery({
    queryKey: studentKeys.subjectUnits(subjectId, gradeKey),
    queryFn: () => studentApi.getSubjectUnits(subjectId),
    staleTime: CURRICULUM_STALE_TIME,
    enabled: Boolean(subjectId),
  });
}

export function useAllCurriculumUnitsQuery() {
  const gradeKey = useStudentGradeKey();
  const subjectsQuery = useSubjectsQuery();
  const subjects = subjectsQuery.data ?? [];
  const unitQueries = useQueries({
    queries: subjects.map((sub) => ({
      queryKey: studentKeys.subjectUnits(sub.id, gradeKey),
      queryFn: () => studentApi.getSubjectUnits(sub.id),
      staleTime: CURRICULUM_STALE_TIME,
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

export function useAllowedGradeScope() {
  const { user } = useAuth();
  const gradeTier = normalizeStudentGrade(user?.grade);
  const { subjects, units, isLoading, isError, refetch } = useAllCurriculumUnitsQuery();

  return useMemo(() => {
    const subjectIds = new Set(subjects.map((s) => s.id));
    const unitIds = new Set(units.map((u) => u.id));
    const lessonIds = new Set(units.flatMap((u) => u.lessons.map((l) => l.id)));
    return {
      gradeTier,
      subjects,
      units,
      isLoading,
      isError,
      refetch,
      isReady: !isLoading && !isError,
      subjectIds,
      unitIds,
      lessonIds,
    };
  }, [gradeTier, isError, isLoading, refetch, subjects, units]);
}

export function useLessonQuery(lessonId: string) {
  const gradeKey = useStudentGradeKey();
  return useQuery({
    queryKey: studentKeys.lesson(lessonId, gradeKey),
    queryFn: () => studentApi.getLesson(lessonId),
    staleTime: LESSON_STALE_TIME,
    enabled: Boolean(lessonId),
    retry: false,
  });
}

export function usePatchLessonProgressMutation(lessonId: string) {
  const qc = useQueryClient();
  const { updateUser } = useAuth();
  const gradeKey = useStudentGradeKey();
  return useMutation({
    mutationFn: (payload: { status: LessonStatus; completionPercent: number }) =>
      studentApi.patchLessonProgress(lessonId, payload),
    onSuccess: (res) => {
      updateUser({ totalPoints: res.totalPoints, isFirstLogin: false });
      void qc.invalidateQueries({ queryKey: studentKeys.lesson(lessonId, gradeKey) });
      void qc.invalidateQueries({ queryKey: studentKeys.subjects(gradeKey) });
      void qc.invalidateQueries({ queryKey: [...studentKeys.all, 'subjectUnits', gradeKey] });
      void qc.invalidateQueries({ queryKey: studentKeys.progress(gradeKey) });
      void qc.invalidateQueries({ queryKey: studentKeys.weakTopics(gradeKey) });
      void qc.invalidateQueries({ queryKey: studentKeys.recommendations(gradeKey) });
      void qc.invalidateQueries({ queryKey: studentKeys.gamificationMe() });
      void qc.invalidateQueries({ queryKey: studentKeys.badges() });
      void qc.invalidateQueries({ queryKey: [...studentKeys.all, 'pointsHistory'] });
      void qc.invalidateQueries({ queryKey: [...studentKeys.all, 'leaderboard'] });
    },
  });
}

export function useProgressOverviewQuery() {
  const gradeKey = useStudentGradeKey();
  return useQuery({
    queryKey: studentKeys.progress(gradeKey),
    queryFn: studentApi.getProgressOverview,
    staleTime: PROGRESS_STALE_TIME,
  });
}

export function useWeakTopicsQuery() {
  const gradeKey = useStudentGradeKey();
  return useQuery({
    queryKey: studentKeys.weakTopics(gradeKey),
    queryFn: studentApi.getWeakTopics,
    staleTime: PROGRESS_STALE_TIME,
  });
}

export function useRecommendationsQuery() {
  const gradeKey = useStudentGradeKey();
  return useQuery({
    queryKey: studentKeys.recommendations(gradeKey),
    queryFn: studentApi.getRecommendations,
    staleTime: PROGRESS_STALE_TIME,
  });
}

export function useGamificationMeQuery() {
  return useQuery({
    queryKey: studentKeys.gamificationMe(),
    queryFn: studentApi.getGamificationMe,
    staleTime: PROGRESS_STALE_TIME,
  });
}

export function useGlossaryQuery(page = 1, pageSize = 12) {
  const gradeKey = useStudentGradeKey();
  return useQuery({
    queryKey: studentKeys.glossary(page, pageSize, gradeKey),
    queryFn: () => studentApi.getGlossary({ page, pageSize }),
    staleTime: CURRICULUM_STALE_TIME,
  });
}

export function useUpdateProfileMutation() {
  const qc = useQueryClient();
  const { updateUser } = useAuth();
  return useMutation({
    mutationFn: (payload: ProfileUpdatePayload) => studentApi.updateProfile(payload),
    onSuccess: (updated) => {
      updateUser(updated);
      void qc.invalidateQueries({ queryKey: [...studentKeys.all, 'subjects'] });
      void qc.invalidateQueries({ queryKey: [...studentKeys.all, 'subjectUnits'] });
      void qc.invalidateQueries({ queryKey: [...studentKeys.all, 'progress'] });
      void qc.invalidateQueries({ queryKey: [...studentKeys.all, 'weakTopics'] });
      void qc.invalidateQueries({ queryKey: [...studentKeys.all, 'recommendations'] });
      void qc.invalidateQueries({ queryKey: [...studentKeys.all, 'leaderboard'] });
      void qc.invalidateQueries({ queryKey: studentKeys.gamificationMe() });
    },
  });
}
