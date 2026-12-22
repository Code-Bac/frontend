import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { parentApi } from '../api/parentApi';

export const parentKeys = {
  all: ['parent'] as const,
  students: () => [...parentKeys.all, 'students'] as const,
  dashboard: (studentId: string) => [...parentKeys.all, 'dashboard', studentId] as const,
};

export function useParentStudentsQuery() {
  return useQuery({
    queryKey: parentKeys.students(),
    queryFn: parentApi.getStudents,
  });
}

export function useParentStudentDashboardQuery(studentId?: string) {
  return useQuery({
    queryKey: parentKeys.dashboard(studentId ?? 'none'),
    queryFn: () => parentApi.getStudentDashboard(studentId!),
    enabled: Boolean(studentId),
    placeholderData: keepPreviousData,
  });
}

export function useLinkStudentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (linkingCode: string) => parentApi.linkStudent(linkingCode),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: parentKeys.all });
    },
  });
}

export function useUnlinkStudentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (studentId: string) => parentApi.unlinkStudent(studentId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: parentKeys.all });
    },
  });
}
