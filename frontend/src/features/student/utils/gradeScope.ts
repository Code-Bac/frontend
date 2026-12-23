import { ApiError } from '../../../lib/api/types';

export const STUDENT_GRADES = ['First Baccalaureate', 'Second Baccalaureate'] as const;
export type CanonicalStudentGrade = (typeof STUDENT_GRADES)[number];
export type StudentGradeTier = 'first' | 'second';

export interface GradeIdentifiableSubject {
  id: string;
  title?: string;
  titleAr?: string;
  grade?: string | null;
}

const PART_QUALIFIER_PATTERN = /(?:الجزء\s+(?:الأول|الاول|الثاني|الثانى)|part\s*[12])/gi;

const FIRST_GRADE_PATTERNS = [
  /^1$/,
  /\bfirst\b/i,
  /\bsec(?:ondary)?[\s_-]*1\b/i,
  /\bgrade[\s_-]*1\b/i,
  /(?:الصف\s+)?(?:الأول|الاول)(?:\s+(?:الثانوي|الثانوى|بكالوريا))?/,
  /أولى/,
  /اولى/,
];

const SECOND_GRADE_PATTERNS = [
  /^2$/,
  /\bsecond\b/i,
  /\bsec(?:ondary)?[\s_-]*2\b/i,
  /\bgrade[\s_-]*2\b/i,
  /(?:الصف\s+)?(?:الثاني|الثانى)(?:\s+(?:الثانوي|الثانوى|بكالوريا))?/,
  /ثانية/,
  /تانية/,
];

export function normalizeStudentGrade(grade?: string | null): StudentGradeTier | null {
  const raw = grade?.trim();
  if (!raw) return null;
  const cleaned = raw.replace(PART_QUALIFIER_PATTERN, ' ').trim();
  if (!cleaned) return null;
  if (SECOND_GRADE_PATTERNS.some((p) => p.test(cleaned))) return 'second';
  if (FIRST_GRADE_PATTERNS.some((p) => p.test(cleaned))) return 'first';
  return null;
}

export function getSubjectGradeTier(subject: GradeIdentifiableSubject): StudentGradeTier | null {
  const explicit = normalizeStudentGrade(subject.grade);
  if (explicit) return explicit;

  const byId = normalizeStudentGrade(subject.id.replace(/[_-]+/g, ' '));
  if (byId) return byId;

  const byTitle = normalizeStudentGrade(subject.title);
  if (byTitle) return byTitle;

  return normalizeStudentGrade(subject.titleAr);
}

export function isSubjectVisibleForGrade(
  subject: GradeIdentifiableSubject,
  userGrade?: string | null,
): boolean {
  const userTier = normalizeStudentGrade(userGrade);
  if (!userTier) return true;
  const subjectTier = getSubjectGradeTier(subject);
  if (!subjectTier) return true;
  return subjectTier === userTier;
}

export function filterSubjectsByGrade<T extends GradeIdentifiableSubject>(
  subjects: readonly T[],
  userGrade?: string | null,
): T[] {
  const userTier = normalizeStudentGrade(userGrade);
  if (!userTier) return [...subjects];
  return subjects.filter((subject) => isSubjectVisibleForGrade(subject, userGrade));
}

export function isGradeRestrictedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 403;
}
