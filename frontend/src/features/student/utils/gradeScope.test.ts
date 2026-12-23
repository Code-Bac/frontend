import { describe, expect, it } from 'vitest';
import { getScopedSeedCatalog } from '../../../mocks/data/studentData';
import type { SubjectSummary } from '../types';
import {
  filterSubjectsByGrade,
  getSubjectGradeTier,
  isSubjectVisibleForGrade,
  normalizeStudentGrade,
} from './gradeScope';

const MOCK_SUBJECTS: SubjectSummary[] = [
  {
    id: 'sub-sec1',
    title: 'Secondary 1',
    titleAr: 'الصف الأول الثانوي',
    subtitle: 'Python',
    subtitleAr: 'بايثون',
    termLabel: 'Full Year',
    grade: 'First Baccalaureate',
    totalUnits: 2,
    totalLessons: 4,
    completedLessons: 2,
    completionPercent: 50,
    firstLessonId: 'l-py-vars',
  },
  {
    id: 'sub-sec2-p1',
    title: 'Secondary 2 Part 1',
    titleAr: 'الصف الثاني الثانوي — الجزء الأول',
    subtitle: 'Algorithms',
    subtitleAr: 'خوارزميات',
    termLabel: 'Part 1',
    grade: 'Second Baccalaureate',
    totalUnits: 1,
    totalLessons: 1,
    completedLessons: 0,
    completionPercent: 0,
    firstLessonId: 'l-bin-search',
  },
  {
    id: 'sub-sec2-p2',
    title: 'Secondary 2 Part 2',
    titleAr: 'الصف الثاني الثانوي — الجزء الثاني',
    subtitle: 'SQL',
    subtitleAr: 'قواعد البيانات',
    termLabel: 'Part 2',
    grade: 'Second Baccalaureate',
    totalUnits: 1,
    totalLessons: 1,
    completedLessons: 0,
    completionPercent: 0,
    firstLessonId: 'l-sql-joins',
  },
];

describe('gradeScope', () => {
  it('normalizes English, Arabic, and shorthand grade strings', () => {
    expect(normalizeStudentGrade('First Baccalaureate')).toBe('first');
    expect(normalizeStudentGrade('الصف الأول بكالوريا')).toBe('first');
    expect(normalizeStudentGrade('الصف الأول الثانوي')).toBe('first');
    expect(normalizeStudentGrade('Secondary 1')).toBe('first');
    expect(normalizeStudentGrade('1')).toBe('first');

    expect(normalizeStudentGrade('Second Baccalaureate')).toBe('second');
    expect(normalizeStudentGrade('الصف الثاني بكالوريا')).toBe('second');
    expect(normalizeStudentGrade('الصف الثاني الثانوي')).toBe('second');
    expect(normalizeStudentGrade('Secondary 2')).toBe('second');
    expect(normalizeStudentGrade('2')).toBe('second');

    expect(normalizeStudentGrade(undefined)).toBeNull();
    expect(normalizeStudentGrade(null)).toBeNull();
    expect(normalizeStudentGrade('')).toBeNull();
    expect(normalizeStudentGrade('   ')).toBeNull();
  });

  it('infers subject grade tier from explicit grade, id, or localized titles', () => {
    expect(getSubjectGradeTier(MOCK_SUBJECTS[0]!)).toBe('first');
    expect(getSubjectGradeTier(MOCK_SUBJECTS[1]!)).toBe('second');
    expect(
      getSubjectGradeTier({
        id: 'sub-sec1',
        title: 'CS Track',
        titleAr: 'مسار',
      }),
    ).toBe('first');
    expect(
      getSubjectGradeTier({
        id: 'custom-id',
        title: 'Secondary 2 Part 1',
        titleAr: 'الصف الثاني الثانوي',
      }),
    ).toBe('second');
    expect(
      getSubjectGradeTier({
        id: 'general-cs',
        title: 'General Skills',
        titleAr: 'مهارات عامة',
      }),
    ).toBeNull();
  });

  it('strictly isolates First Baccalaureate vs Second Baccalaureate subjects', () => {
    const firstOnly = filterSubjectsByGrade(MOCK_SUBJECTS, 'First Baccalaureate');
    expect(firstOnly.map((s) => s.id)).toEqual(['sub-sec1']);

    const secondOnly = filterSubjectsByGrade(MOCK_SUBJECTS, 'Second Baccalaureate');
    expect(secondOnly.map((s) => s.id)).toEqual(['sub-sec2-p1', 'sub-sec2-p2']);

    expect(isSubjectVisibleForGrade(MOCK_SUBJECTS[0]!, 'First Baccalaureate')).toBe(true);
    expect(isSubjectVisibleForGrade(MOCK_SUBJECTS[1]!, 'First Baccalaureate')).toBe(false);
    expect(isSubjectVisibleForGrade(MOCK_SUBJECTS[0]!, 'Second Baccalaureate')).toBe(false);
    expect(isSubjectVisibleForGrade(MOCK_SUBJECTS[2]!, 'Second Baccalaureate')).toBe(true);
  });

  it('falls back to all subjects when grade is unset', () => {
    expect(filterSubjectsByGrade(MOCK_SUBJECTS, undefined)).toHaveLength(3);
    expect(filterSubjectsByGrade(MOCK_SUBJECTS, '')).toHaveLength(3);
  });

  it('does not misclassify Secondary 2 Part 1 Arabic title ("الجزء الأول") as first grade', () => {
    expect(normalizeStudentGrade('الصف الثاني الثانوي — الجزء الأول')).toBe('second');
    expect(
      getSubjectGradeTier({
        id: 'uuid-sec2-p1',
        title: 'Algorithms Part 1',
        titleAr: 'الصف الثاني الثانوي — الجزء الأول',
      }),
    ).toBe('second');
  });

  it('guarantees every seeded assessment question stays strictly inside its grade catalog', () => {
    for (const grade of ['First Baccalaureate', 'Second Baccalaureate'] as const) {
      const catalog = getScopedSeedCatalog(grade);
      expect(catalog.assessments.length).toBeGreaterThan(0);
      for (const assessment of catalog.assessments) {
        for (const qid of assessment.questionIds) {
          expect(
            catalog.questionIds.has(qid),
            `${assessment.id} includes out-of-grade question ${qid} for ${grade}`,
          ).toBe(true);
        }
      }
    }
  });
});
