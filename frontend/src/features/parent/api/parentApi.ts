import { apiRequest, encodePathSegment } from '../../../lib/api/client';
import type { LinkedStudentSummary, ParentStudentDashboard } from '../types';

export const parentApi = {
  getStudents: () => apiRequest<LinkedStudentSummary[]>('/parent/students'),

  getStudentDashboard: (studentId: string) =>
    apiRequest<ParentStudentDashboard>(
      `/parent/students/${encodePathSegment(studentId, 'studentId')}/dashboard`,
    ),

  linkStudent: (linkingCode: string) =>
    apiRequest<LinkedStudentSummary>('/parent/students/link', {
      method: 'POST',
      body: { linkingCode },
    }),

  unlinkStudent: (studentId: string) =>
    apiRequest<void>(`/parent/students/${encodePathSegment(studentId, 'studentId')}`, {
      method: 'DELETE',
    }),
};
