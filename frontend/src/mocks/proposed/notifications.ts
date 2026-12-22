import { http, HttpResponse } from 'msw';
import type { NotificationItem } from '../../features/notifications/types';
import type { UserRole } from '../../lib/api/types';
import { getMockAccountFromRequest } from '../handlers/auth';

const SEED_BY_ROLE: Record<UserRole, NotificationItem[]> = {
  Student: [
    {
      id: 'notif-stu-1',
      category: 'community',
      title: 'Your answer was marked Best Answer',
      titleAr: 'إجابتك اتعلّم عليها كأحسن إجابة',
      body: 'Kamal Tarek marked your reply on Binary Search complexity as Best Answer (+15 pts).',
      bodyAr: 'كمال طارق علّم على ردّك في سؤال تعقيد الـ Binary Search كأحسن إجابة (+15 نقطة).',
      isRead: false,
      createdAt: '2026-12-16T06:40:00Z',
      actionUrl: '/app/community',
    },
    {
      id: 'notif-stu-2',
      category: 'assessment',
      title: 'Unit 3 Mock Exam is ready',
      titleAr: 'Mock Exam الوحدة 3 جاهز',
      body: 'Test your Searching & Sorting skills with 10 timed Baccalaureate questions.',
      bodyAr: 'اختبر مستواك في الـ Searching & Sorting بـ 10 أسئلة بنظام البكالوريا.',
      isRead: false,
      createdAt: '2026-12-16T05:15:00Z',
      actionUrl: '/app/mock-exams',
    },
    {
      id: 'notif-stu-3',
      category: 'curriculum',
      title: 'Keep your 7-day Streak alive',
      titleAr: 'حافظ على الـ Streak بتاعك (7 أيام)',
      body: 'Complete one Python exercise today to reach your Silver Badge milestone.',
      bodyAr: 'خلّص تمرين Python واحد النهارده عشان تقرّب من الـ Silver Badge.',
      isRead: true,
      createdAt: '2026-12-15T19:20:00Z',
      actionUrl: '/app/curriculum',
    },
  ],
  Reviewer: [
    {
      id: 'notif-rev-1',
      category: 'review',
      title: 'New Quiz revision awaiting review',
      titleAr: 'في Quiz جديد مستني مراجعتك',
      body: 'Hisham Mansour submitted Revision #1 for "Binary Search Trace Mastery Quiz".',
      bodyAr: 'هشام منصور بعت Revision #1 لـ "Quiz إتقان تتبع الـ Binary Search".',
      isRead: false,
      createdAt: '2026-12-16T06:55:00Z',
      actionUrl: '/reviewer/revisions/rev-quiz-pending-2',
    },
    {
      id: 'notif-rev-2',
      category: 'review',
      title: 'New Question revision submitted',
      titleAr: 'سؤال جديد اتبعت للمراجعة',
      body: 'Nested range(3) star count question is queued in Pending Review.',
      bodyAr: 'سؤال عدد النجوم في range(3) مستني قرارك في قائمة المراجعة.',
      isRead: false,
      createdAt: '2026-12-16T04:10:00Z',
      actionUrl: '/reviewer/revisions/rev-q-pending-1',
    },
    {
      id: 'notif-rev-3',
      category: 'system',
      title: 'Changes requested on Recursion lesson',
      titleAr: 'اتبعتت ملاحظات تعديل على درس Recursion',
      body: 'Waiting for Admin to add the call stack trace table for fact(4).',
      bodyAr: 'في انتظار الأدمن يضيف جدول تتبع الـ Call Stack لـ fact(4).',
      isRead: true,
      createdAt: '2026-12-15T16:30:00Z',
      actionUrl: '/reviewer?status=ChangesRequested',
    },
  ],
  Admin: [
    {
      id: 'notif-adm-1',
      category: 'review',
      title: 'Reviewer requested changes on a Lesson',
      titleAr: 'الـ Reviewer طلب تعديلات على درس',
      body: 'Tarek El-Masry left feedback on "Recursion Base Cases & Call Stack".',
      bodyAr: 'طارق المصري ساب ملاحظات على درس "الـ Recursion والـ Call Stack".',
      isRead: false,
      createdAt: '2026-12-16T06:50:00Z',
      actionUrl: '/admin/revisions/rev-l-recursion-2',
    },
    {
      id: 'notif-adm-2',
      category: 'system',
      title: 'AI Knowledge Source indexing in progress',
      titleAr: 'جاري فهرسة مصدر AI جديد',
      body: '"Official Python & SQL Exam Rubric Guide 2026" has 42 RAG chunks processed.',
      bodyAr: 'تمت معالجة 42 chunk لملف "Official Python & SQL Exam Rubric Guide 2026".',
      isRead: false,
      createdAt: '2026-12-16T03:45:00Z',
      actionUrl: '/admin/ai-sources',
    },
    {
      id: 'notif-adm-3',
      category: 'community',
      title: '2 AI Draft Questions ready to review',
      titleAr: 'في مسودتين AI جاهزين للمراجعة',
      body: 'Review generated Python & SQL drafts and submit them to the question queue.',
      bodyAr: 'راجع أسئلة الـ Python و الـ SQL المتولّدة وابعتها لقائمة المراجعة.',
      isRead: true,
      createdAt: '2026-12-15T14:10:00Z',
      actionUrl: '/admin/ai-questions',
    },
  ],
  Parent: [
    {
      id: 'notif-par-1',
      category: 'assessment',
      title: 'New Quiz score recorded for Youssef Adel',
      titleAr: 'درجة Quiz جديدة اتسجّلت ليوسف عادل',
      body: 'Scored 85% on Unit 1 Checkup Quiz (counted toward course mastery).',
      bodyAr: 'جاب 85% في Quiz الوحدة الأولى واتحسبت ضمن التقدم العام.',
      isRead: false,
      createdAt: '2026-12-16T06:20:00Z',
      actionUrl: '/parent',
    },
    {
      id: 'notif-par-2',
      category: 'parent',
      title: 'Topic flagged for extra practice',
      titleAr: 'في درس محتاج شوية تركيز ومراجعة',
      body: 'Binary Search & Logarithmic Time accuracy is currently 62% (75% target).',
      bodyAr: 'الدقة في درس الـ Binary Search دلوقتي 62% والمطلوب نوصل لـ 75%.',
      isRead: false,
      createdAt: '2026-12-16T02:30:00Z',
      actionUrl: '/parent',
    },
    {
      id: 'notif-par-3',
      category: 'curriculum',
      title: 'Weekly study streak milestone',
      titleAr: 'إنجاز انتظام أسبوعي في المذاكرة',
      body: 'Youssef maintained a 5-day study streak across Baccalaureate CS lessons.',
      bodyAr: 'يوسف كمّل 5 أيام متواصلة في مذاكرة دروس البكالوريا.',
      isRead: true,
      createdAt: '2026-12-15T18:00:00Z',
      actionUrl: '/parent',
    },
  ],
};

const userNotificationStores = new Map<string, NotificationItem[]>();

function getNotificationsForUser(userId: string, role: UserRole): NotificationItem[] {
  let list = userNotificationStores.get(userId);
  if (!list) {
    list = (SEED_BY_ROLE[role] ?? []).map((item) => ({ ...item }));
    userNotificationStores.set(userId, list);
  }
  return list;
}

export function resetMockNotificationsState(): void {
  userNotificationStores.clear();
}

export const notificationsProposedHandlers = [
  http.get('*/api/v1/notifications', ({ request }) => {
    const account = getMockAccountFromRequest(request);
    if (!account) {
      return HttpResponse.json(
        { status: 401, code: 'INVALID_CREDENTIALS', detail: 'Authentication required.' },
        { status: 401 },
      );
    }

    const url = new URL(request.url);
    const unreadOnly = url.searchParams.get('unreadOnly') === 'true';
    const category = (url.searchParams.get('category') || '').trim();
    const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
    const pageSize = Math.max(1, Number(url.searchParams.get('pageSize')) || 20);

    const all = getNotificationsForUser(account.id, account.role);
    const unreadCount = all.filter((n) => !n.isRead).length;
    const filtered = all.filter(
      (n) => (!unreadOnly || !n.isRead) && (!category || n.category === category),
    );
    const start = (page - 1) * pageSize;

    return HttpResponse.json(
      {
        items: filtered.slice(start, start + pageSize),
        unreadCount,
        totalCount: filtered.length,
      },
      { status: 200 },
    );
  }),

  http.post('*/api/v1/notifications/read-all', ({ request }) => {
    const account = getMockAccountFromRequest(request);
    if (!account) {
      return HttpResponse.json(
        { status: 401, code: 'INVALID_CREDENTIALS', detail: 'Authentication required.' },
        { status: 401 },
      );
    }

    const list = getNotificationsForUser(account.id, account.role);
    let updatedCount = 0;
    list.forEach((n) => {
      if (!n.isRead) {
        n.isRead = true;
        updatedCount += 1;
      }
    });

    return HttpResponse.json({ updatedCount }, { status: 200 });
  }),

  http.post('*/api/v1/notifications/:id/read', ({ request, params }) => {
    const account = getMockAccountFromRequest(request);
    if (!account) {
      return HttpResponse.json(
        { status: 401, code: 'INVALID_CREDENTIALS', detail: 'Authentication required.' },
        { status: 401 },
      );
    }

    const list = getNotificationsForUser(account.id, account.role);
    const target = list.find((n) => n.id === String(params.id));
    if (!target) {
      return HttpResponse.json(
        { status: 404, code: 'CONTENT_NOT_PUBLISHED', detail: 'Notification not found.' },
        { status: 404 },
      );
    }

    target.isRead = true;
    return HttpResponse.json({ id: target.id, isRead: true }, { status: 200 });
  }),
];
