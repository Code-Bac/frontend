import { http, HttpResponse } from 'msw';
import type { LinkedStudentSummary, ParentStudentDashboard } from '../../features/parent/types';
import { getLinkedStudentIds } from '../data/parentData';
import {
  computeBadgeFromPoints,
  computeLessonStatusForStore,
  getOrCreateStudentStore,
  SEED_ASSESSMENTS,
  SEED_LESSONS,
  SEED_SUBJECTS,
  SEED_UNITS,
} from '../data/studentData';
import type { MockAccount } from '../data/users';
import { getMockAccountFromRequest, getMockAccounts } from './auth';

export function requireParent(request: Request) {
  const account = getMockAccountFromRequest(request);
  if (!account) {
    return {
      error: HttpResponse.json(
        { status: 401, code: 'INVALID_CREDENTIALS', detail: 'Authentication required.' },
        { status: 401 },
      ),
    } as const;
  }
  if (account.role !== 'Parent') {
    return {
      error: HttpResponse.json(
        { status: 403, code: 'FORBIDDEN', detail: 'Parent access required.' },
        { status: 403 },
      ),
    } as const;
  }
  return { account } as const;
}

export function buildLinkedStudentSummary(student: MockAccount): LinkedStudentSummary {
  const store = getOrCreateStudentStore(student.id);
  const completedCount = SEED_LESSONS.filter(
    (l) => computeLessonStatusForStore(l.id, store).status === 'Completed',
  ).length;
  const overallCompletionPercent =
    SEED_LESSONS.length > 0 ? Math.round((completedCount / SEED_LESSONS.length) * 100) : 0;
  const totalPoints = student.totalPoints ?? 0;

  return {
    studentId: student.id,
    fullName: student.fullName,
    avatarKey: student.avatarKey,
    badgeLevel: computeBadgeFromPoints(totalPoints).currentBadge,
    totalPoints,
    currentStreak: student.streak.current,
    overallCompletionPercent,
    linkedAt: student.createdAt ?? '2026-10-15T10:00:00Z',
  };
}

export const parentHandlers = [
  http.get('*/api/v1/parent/students', ({ request }) => {
    const { account, error } = requireParent(request);
    if (error) return error;

    const linkedIds = getLinkedStudentIds(account.id);
    const accounts = getMockAccounts();
    const list: LinkedStudentSummary[] = linkedIds
      .map((sid) => accounts.find((a) => a.id === sid && a.role === 'Student'))
      .filter((acc): acc is MockAccount => Boolean(acc))
      .map(buildLinkedStudentSummary);

    return HttpResponse.json(list, { status: 200 });
  }),

  // Strictly read-only approved progress (never exposes AI chat or source code per Section 16.3)
  http.get('*/api/v1/parent/students/:studentId/dashboard', ({ request, params }) => {
    const { account, error } = requireParent(request);
    if (error) return error;

    const studentId = String(params.studentId);
    const linkedIds = getLinkedStudentIds(account.id);
    if (!linkedIds.includes(studentId)) {
      return HttpResponse.json(
        {
          status: 403,
          code: 'FORBIDDEN',
          detail: 'You are not linked to this student account.',
        },
        { status: 403 },
      );
    }

    const student = getMockAccounts().find((a) => a.id === studentId && a.role === 'Student');
    if (!student) {
      return HttpResponse.json(
        { status: 404, code: 'UNKNOWN_ERROR', detail: 'Student not found.' },
        { status: 404 },
      );
    }

    const store = getOrCreateStudentStore(student.id);
    const summary = buildLinkedStudentSummary(student);
    const completedLessonsCount = SEED_LESSONS.filter(
      (l) => computeLessonStatusForStore(l.id, store).status === 'Completed',
    ).length;

    const units = SEED_UNITS.map((u) => {
      const unitLessons = SEED_LESSONS.filter((l) => l.unitId === u.id);
      const done = unitLessons.filter(
        (l) => computeLessonStatusForStore(l.id, store).status === 'Completed',
      ).length;
      const subject = SEED_SUBJECTS.find((s) => s.id === u.subjectId);
      return {
        unitId: u.id,
        unitTitle: `Unit ${u.unitNumber}: ${u.title}`,
        unitTitleAr: `الوحدة ${u.unitNumber}: ${u.titleAr}`,
        subjectTitle: subject?.title ?? 'Baccalaureate CS',
        subjectTitleAr: subject?.titleAr ?? 'بكالوريا علوم الحاسب',
        completedLessons: done,
        totalLessons: unitLessons.length,
        completionPercent:
          unitLessons.length > 0 ? Math.round((done / unitLessons.length) * 100) : 0,
      };
    });

    const assessmentsHistory = Object.entries(store.assessmentAttempts).flatMap(([id, list]) => {
      const meta = SEED_ASSESSMENTS.find((a) => a.id === id);
      const lesson = meta?.lessonId ? SEED_LESSONS.find((l) => l.id === meta.lessonId) : undefined;
      const unit = meta?.unitId ? SEED_UNITS.find((u) => u.id === meta.unitId) : undefined;
      const kind = meta?.kind ?? 'quiz';
      const titleAr =
        kind === 'mockExam'
          ? unit
            ? `Mock Exam — ${unit.titleAr}`
            : undefined
          : lesson
            ? `Quiz — ${lesson.titleAr}`
            : unit
              ? `Quiz — ${unit.titleAr}`
              : undefined;
      return list.map((att) => ({
        id: att.attemptId,
        kind,
        title: meta?.title ?? att.title,
        titleAr,
        score: att.score,
        maxScore: att.maxScore,
        countedScore: att.countedScore,
        submittedAt: att.submittedAt,
      }));
    });
    assessmentsHistory.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

    const weakTopics = Object.entries(store.weakTopicAccuracy).map(([lessonId, acc]) => {
      const l = SEED_LESSONS.find((lesson) => lesson.id === lessonId);
      const u = SEED_UNITS.find((unit) => unit.id === l?.unitId);
      return {
        lessonId,
        lessonTitle: l?.title ?? lessonId,
        lessonTitleAr: l?.titleAr,
        unitTitle: u ? `Unit ${u.unitNumber}: ${u.title}` : 'Curriculum',
        unitTitleAr: u ? `الوحدة ${u.unitNumber}: ${u.titleAr}` : 'المنهج',
        accuracyPercent: acc,
      };
    });

    const dashboard: ParentStudentDashboard = {
      student: summary,
      overallCompletionPercent: summary.overallCompletionPercent,
      completedLessonsCount,
      totalLessonsCount: SEED_LESSONS.length,
      totalPoints: summary.totalPoints,
      badgeLevel: summary.badgeLevel,
      streak: { ...student.streak },
      units,
      assessmentsHistory,
      weakTopics,
    };

    return HttpResponse.json(dashboard, { status: 200 });
  }),
];
