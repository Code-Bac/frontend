import { http, HttpResponse } from 'msw';
import type { LinkedStudentSummary, ParentStudentDashboard } from '../../features/parent/types';
import { getLinkedStudentIds } from '../data/parentData';
import {
  computeBadgeFromPoints,
  computeLessonStatusForStore,
  getOrCreateStudentStore,
  SEED_ASSESSMENTS,
  SEED_EXERCISES,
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

    const completedLessons = SEED_LESSONS.filter(
      (l) => computeLessonStatusForStore(l.id, store).status === 'Completed',
    ).map((l, idx) => {
      const u = SEED_UNITS.find((unit) => unit.id === l.unitId);
      const matchingTx = store.pointsHistory.find((tx) =>
        tx.reason.toLowerCase().includes(l.title.toLowerCase().slice(0, 14)),
      );
      const fallbackDate = new Date(
        Date.parse('2026-12-08T16:40:00Z') - idx * 86400000,
      ).toISOString();
      return {
        lessonId: l.id,
        lessonTitle: l.title,
        lessonTitleAr: l.titleAr,
        unitTitle: u ? `Unit ${u.unitNumber}: ${u.title}` : 'Curriculum',
        unitTitleAr: u ? `الوحدة ${u.unitNumber}: ${u.titleAr}` : 'المنهج',
        completedAt: matchingTx?.createdAt ?? store.lastOpenedAt ?? fallbackDate,
      };
    });

    // Strictly status only — never expose student code or submissions (Section 16.3)
    const exerciseProgress = SEED_EXERCISES.map((ex) => {
      const lesson = SEED_LESSONS.find((l) => l.id === ex.lessonId);
      const st = store.exerciseState[ex.id]?.status ?? 'NotStarted';
      return {
        exerciseId: ex.id,
        title: ex.title,
        lessonTitle: lesson?.title ?? 'Lesson',
        lessonTitleAr: lesson?.titleAr,
        status: st,
      };
    });

    const candidateTimestamps = [
      store.lastOpenedAt,
      assessmentsHistory[0]?.submittedAt,
      store.pointsHistory[0]?.createdAt,
      student.createdAt,
    ].filter((val): val is string => Boolean(val));
    candidateTimestamps.sort((a, b) => b.localeCompare(a));
    const lastActiveAt = candidateTimestamps[0] ?? null;

    const latestTs = lastActiveAt ? Date.parse(lastActiveAt) : Date.parse('2026-12-08T16:40:00Z');
    const weekMs = 7 * 86400000;
    const thisWeekPoints = store.pointsHistory
      .filter((tx) => {
        const ts = Date.parse(tx.createdAt);
        return !Number.isNaN(ts) && ts >= latestTs - weekMs;
      })
      .reduce((sum, tx) => sum + tx.points, 0);
    const prevWeekPoints = store.pointsHistory
      .filter((tx) => {
        const ts = Date.parse(tx.createdAt);
        return !Number.isNaN(ts) && ts < latestTs - weekMs && ts >= latestTs - weekMs * 2;
      })
      .reduce((sum, tx) => sum + tx.points, 0);

    const avgScorePercent =
      assessmentsHistory.length > 0
        ? Math.round(
            assessmentsHistory.reduce(
              (sum, a) => sum + (a.maxScore > 0 ? (a.countedScore / a.maxScore) * 100 : 0),
              0,
            ) / assessmentsHistory.length,
          )
        : null;

    const weeklySummary = {
      thisWeekLessons:
        completedLessons.length > 0 ? Math.max(1, Math.ceil(completedLessons.length * 0.6)) : 0,
      prevWeekLessons: Math.max(
        0,
        completedLessons.length - Math.ceil(completedLessons.length * 0.6),
      ),
      thisWeekPoints,
      prevWeekPoints,
      thisWeekAssessments: assessmentsHistory.length,
      avgScorePercent,
      periodStart: new Date(latestTs - weekMs).toISOString(),
      periodEnd: new Date(latestTs).toISOString(),
    };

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
      lastActiveAt,
      completedLessons,
      exerciseProgress,
      weeklySummary,
    };

    return HttpResponse.json(dashboard, { status: 200 });
  }),
];
