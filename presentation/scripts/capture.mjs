import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PRESENTATION_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(PRESENTATION_ROOT, '..');
const FRONTEND_DIR = path.join(REPO_ROOT, 'frontend');
const SCREENSHOTS_ROOT = path.join(PRESENTATION_ROOT, 'assets', 'screenshots');
const MANIFEST_PATH = path.join(SCREENSHOTS_ROOT, 'manifest.json');

const PORT = Number(process.env.CAPTURE_PORT || 4173);
const BASE_URL = `http://127.0.0.1:${PORT}`;

const ACCOUNTS = {
  guest: null,
  student: '11111111-1111-4111-8111-111111111111', // youssef@codebac.eg
  studentFirst: '22222222-2222-4222-8222-222222222222', // salma@codebac.eg
  admin: '33333333-3333-4333-8333-333333333333', // admin@codebac.eg
  parent: '77777777-7777-4777-8777-777777777777', // parent@codebac.eg
  reviewer: '88888888-8888-4888-8888-888888888888', // reviewer@codebac.eg
};

const SHOTS = [
  // 01 - Landing
  { id: 'landing-hero-ar-light', category: '01-landing', route: '/', role: 'guest', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'الصفحة الرئيسية (الواجهة)' },
  { id: 'landing-full-ar-light', category: '01-landing', route: '/', role: 'guest', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: true, titleAr: 'الصفحة الرئيسية (كاملة)' },
  { id: 'landing-hero-ar-dark', category: '01-landing', route: '/', role: 'guest', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'الصفحة الرئيسية (داكن)' },
  { id: 'landing-full-ar-dark', category: '01-landing', route: '/', role: 'guest', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: true, titleAr: 'الصفحة الرئيسية (كاملة داكن)' },
  { id: 'landing-hero-en-light', category: '01-landing', route: '/', role: 'guest', lang: 'en', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'Landing Hero (EN)' },
  { id: 'landing-full-en-light', category: '01-landing', route: '/', role: 'guest', lang: 'en', theme: 'light', viewport: 'desktop', fullPage: true, titleAr: 'Landing Full (EN)' },
  { id: 'landing-hero-en-dark', category: '01-landing', route: '/', role: 'guest', lang: 'en', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'Landing Hero (EN Dark)' },

  // 02 - Auth & System States
  { id: 'auth-login-ar-light', category: '02-auth', route: '/login', role: 'guest', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'تسجيل الدخول' },
  { id: 'auth-login-ar-dark', category: '02-auth', route: '/login', role: 'guest', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'تسجيل الدخول (داكن)' },
  { id: 'auth-login-en-light', category: '02-auth', route: '/login', role: 'guest', lang: 'en', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'Login (EN)' },
  { id: 'auth-register-ar-light', category: '02-auth', route: '/register', role: 'guest', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'إنشاء حساب جديد' },
  { id: 'auth-register-ar-dark', category: '02-auth', route: '/register', role: 'guest', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'إنشاء حساب جديد (داكن)' },
  { id: 'auth-forgot-ar-light', category: '02-auth', route: '/forgot-password', role: 'guest', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'نسيت كلمة السر' },
  { id: 'auth-verify-ar-light', category: '02-auth', route: '/verify-email?token=valid', role: 'guest', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'تأكيد البريد الإلكتروني' },
  { id: 'auth-reset-ar-light', category: '02-auth', route: '/reset-password?token=valid', role: 'guest', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'تغيير كلمة السر' },
  { id: 'sys-403-ar-light', category: '02-auth', route: '/403', role: 'guest', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'صفحة خطأ 403' },
  { id: 'sys-404-ar-light', category: '02-auth', route: '/not-found', role: 'guest', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'صفحة خطأ 404' },
  { id: 'sys-503-ar-light', category: '02-auth', route: '/503', role: 'guest', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'صفحة صيانة 503' },

  // 03 - Student Portal (All 21 routes in AR Light)
  { id: 'student-welcome-ar-light', category: '03-student', route: '/app/welcome', role: 'studentFirst', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'رحلة الترحيب (أول دخول)' },
  { id: 'student-dashboard-ar-light', category: '03-student', route: '/app/dashboard', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'لوحة الطالب (Dashboard)' },
  { id: 'student-curriculum-ar-light', category: '03-student', route: '/app/curriculum', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'خريطة المنهج' },
  { id: 'student-lesson-ar-light', category: '03-student', route: '/app/lessons/l-py-vars', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'شاشة الدرس التفاعلي' },
  { id: 'student-exercise-ar-light', category: '03-student', route: '/app/exercises/ex-grade', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'محرر الأكواد (Python IDE)' },
  { id: 'student-quizzes-ar-light', category: '03-student', route: '/app/quizzes', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'قائمة الـ Quizzes' },
  { id: 'student-quiz-taking-ar-light', category: '03-student', route: '/app/quizzes/quiz-1', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'حل Quiz' },
  { id: 'student-quiz-result-ar-light', category: '03-student', route: '/app/quizzes/quiz-1/attempts/att-q1-seed', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'نتيجة الـ Quiz' },
  { id: 'student-mock-exams-ar-light', category: '03-student', route: '/app/mock-exams', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'الـ Mock Exams' },
  { id: 'student-mock-start-ar-light', category: '03-student', route: '/app/mock-exams/mock-1', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'بداية الـ Mock Exam' },
  { id: 'student-mock-live-ar-light', category: '03-student', route: '/app/mock-exams/mock-1/live', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'وضع الامتحان (ExamShell)' },
  { id: 'student-mock-result-ar-light', category: '03-student', route: '/app/mock-exams/mock-1/attempts/att-m1-seed', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'نتيجة الـ Mock Exam' },
  { id: 'student-question-bank-ar-light', category: '03-student', route: '/app/question-bank', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'بنك الأسئلة' },
  { id: 'student-progress-ar-light', category: '03-student', route: '/app/progress', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'تحليل التقدّم' },
  { id: 'student-achievements-ar-light', category: '03-student', route: '/app/achievements', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'الإنجازات والشارات' },
  { id: 'student-leaderboard-ar-light', category: '03-student', route: '/app/leaderboard', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'لوحة الشرف (Leaderboard)' },
  { id: 'student-community-ar-light', category: '03-student', route: '/app/community', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'المجتمع الطلابي' },
  { id: 'student-community-new-ar-light', category: '03-student', route: '/app/community/new', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'إنشاء بوست بالكود' },
  { id: 'student-community-post-ar-light', category: '03-student', route: '/app/community/post-1', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'تفاصيل البوست والردود' },
  { id: 'student-focus-ar-light', category: '03-student', route: '/app/focus', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'استوديو التركيز (Focus Studio)' },
  { id: 'student-profile-ar-light', category: '03-student', route: '/app/profile', role: 'student', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'حساب الطالب' },

  // 03 - Student Portal (Key AR Dark variants)
  { id: 'student-dashboard-ar-dark', category: '03-student', route: '/app/dashboard', role: 'student', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'لوحة الطالب (داكن)' },
  { id: 'student-curriculum-ar-dark', category: '03-student', route: '/app/curriculum', role: 'student', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'خريطة المنهج (داكن)' },
  { id: 'student-lesson-ar-dark', category: '03-student', route: '/app/lessons/l-py-vars', role: 'student', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'الدرس التفاعلي (داكن)' },
  { id: 'student-exercise-ar-dark', category: '03-student', route: '/app/exercises/ex-grade', role: 'student', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'محرر الأكواد (داكن)' },
  { id: 'student-mock-live-ar-dark', category: '03-student', route: '/app/mock-exams/mock-1/live', role: 'student', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'وضع الامتحان (داكن)' },
  { id: 'student-progress-ar-dark', category: '03-student', route: '/app/progress', role: 'student', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'تحليل التقدّم (داكن)' },
  { id: 'student-achievements-ar-dark', category: '03-student', route: '/app/achievements', role: 'student', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'الإنجازات (داكن)' },
  { id: 'student-leaderboard-ar-dark', category: '03-student', route: '/app/leaderboard', role: 'student', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'لوحة الشرف (داكن)' },
  { id: 'student-community-ar-dark', category: '03-student', route: '/app/community', role: 'student', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'المجتمع (داكن)' },
  { id: 'student-focus-ar-dark', category: '03-student', route: '/app/focus', role: 'student', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'استوديو التركيز (داكن)' },

  // 03 - Student Portal (Key EN Light comparisons)
  { id: 'student-dashboard-en-light', category: '03-student', route: '/app/dashboard', role: 'student', lang: 'en', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'Student Dashboard (EN)' },
  { id: 'student-exercise-en-light', category: '03-student', route: '/app/exercises/ex-grade', role: 'student', lang: 'en', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'Python Exercise (EN)' },
  { id: 'student-leaderboard-en-light', category: '03-student', route: '/app/leaderboard', role: 'student', lang: 'en', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'Leaderboard (EN)' },
  { id: 'student-community-en-light', category: '03-student', route: '/app/community', role: 'student', lang: 'en', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'Community (EN)' },
  { id: 'student-focus-en-light', category: '03-student', route: '/app/focus', role: 'student', lang: 'en', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'Focus Studio (EN)' },
  { id: 'student-curriculum-en-light', category: '03-student', route: '/app/curriculum', role: 'student', lang: 'en', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'Curriculum (EN)' },

  // 04 - Parent Portal
  { id: 'parent-dashboard-ar-light', category: '04-parent', route: '/parent', role: 'parent', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'لوحة ولي الأمر' },
  { id: 'parent-dashboard-ar-dark', category: '04-parent', route: '/parent', role: 'parent', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'لوحة ولي الأمر (داكن)' },
  { id: 'parent-dashboard-en-light', category: '04-parent', route: '/parent', role: 'parent', lang: 'en', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'Parent Dashboard (EN)' },
  { id: 'parent-profile-ar-light', category: '04-parent', route: '/parent/profile', role: 'parent', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'حساب ولي الأمر' },

  // 05 - Reviewer Portal
  { id: 'reviewer-queue-ar-light', category: '05-reviewer', route: '/reviewer', role: 'reviewer', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'قائمة المراجعة (Reviewer Queue)' },
  { id: 'reviewer-queue-ar-dark', category: '05-reviewer', route: '/reviewer', role: 'reviewer', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'قائمة المراجعة (داكن)' },
  { id: 'reviewer-queue-en-light', category: '05-reviewer', route: '/reviewer', role: 'reviewer', lang: 'en', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'Reviewer Queue (EN)' },
  { id: 'reviewer-diff-ar-light', category: '05-reviewer', route: '/reviewer/revisions/rev-q-pending-1', role: 'reviewer', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'مقارنة التعديلات (Diff)' },
  { id: 'reviewer-diff-ar-dark', category: '05-reviewer', route: '/reviewer/revisions/rev-q-pending-1', role: 'reviewer', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'مقارنة التعديلات (داكن)' },
  { id: 'reviewer-profile-ar-light', category: '05-reviewer', route: '/reviewer/profile', role: 'reviewer', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'حساب المراجع' },

  // 06 - Admin Portal
  { id: 'admin-dashboard-ar-light', category: '06-admin', route: '/admin', role: 'admin', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'لوحة الإدارة (Admin Dashboard)' },
  { id: 'admin-dashboard-ar-dark', category: '06-admin', route: '/admin', role: 'admin', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'لوحة الإدارة (داكن)' },
  { id: 'admin-dashboard-en-light', category: '06-admin', route: '/admin', role: 'admin', lang: 'en', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'Admin Dashboard (EN)' },
  { id: 'admin-users-ar-light', category: '06-admin', route: '/admin/users', role: 'admin', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'إدارة المستخدمين' },
  { id: 'admin-content-ar-light', category: '06-admin', route: '/admin/content/subjects', role: 'admin', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'إدارة المحتوى والمواد' },
  { id: 'admin-editor-ar-light', category: '06-admin', route: '/admin/content/lessons/l-recursion-draft', role: 'admin', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'محرر الدروس (Markdown)' },
  { id: 'admin-revision-ar-light', category: '06-admin', route: '/admin/revisions/rev-l-recursion-2', role: 'admin', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'مراجعة نسخة محتوى' },
  { id: 'admin-ai-questions-ar-light', category: '06-admin', route: '/admin/ai-questions', role: 'admin', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'أسئلة الذكاء الاصطناعي (AI)' },
  { id: 'admin-ai-sources-ar-light', category: '06-admin', route: '/admin/ai-sources', role: 'admin', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'مصادر الـ RAG' },
  { id: 'admin-community-ar-light', category: '06-admin', route: '/admin/community', role: 'admin', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'إشراف المجتمع' },
  { id: 'admin-audit-log-ar-light', category: '06-admin', route: '/admin/audit-log', role: 'admin', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'سجل النشاط (Audit Log)' },
  { id: 'admin-profile-ar-light', category: '06-admin', route: '/admin/profile', role: 'admin', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'حساب الإدارة' },

  // 07 - Design System Showcase
  { id: 'ds-components-ar-light', category: '07-design-system', route: '/dev/components', role: 'guest', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'نظام التصميم (الواجهة)' },
  { id: 'ds-components-full-ar-light', category: '07-design-system', route: '/dev/components', role: 'guest', lang: 'ar', theme: 'light', viewport: 'desktop', fullPage: true, titleAr: 'نظام التصميم (كامل)' },
  { id: 'ds-components-ar-dark', category: '07-design-system', route: '/dev/components', role: 'guest', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: false, titleAr: 'نظام التصميم (داكن)' },
  { id: 'ds-components-full-ar-dark', category: '07-design-system', route: '/dev/components', role: 'guest', lang: 'ar', theme: 'dark', viewport: 'desktop', fullPage: true, titleAr: 'نظام التصميم (كامل داكن)' },
  { id: 'ds-components-en-light', category: '07-design-system', route: '/dev/components', role: 'guest', lang: 'en', theme: 'light', viewport: 'desktop', fullPage: false, titleAr: 'Design System (EN)' },

  // 08 - Mobile (390×844 @ 2x)
  { id: 'mobile-landing-ar-light', category: '08-mobile', route: '/', role: 'guest', lang: 'ar', theme: 'light', viewport: 'mobile', fullPage: false, titleAr: 'الرئيسية — موبايل' },
  { id: 'mobile-landing-ar-dark', category: '08-mobile', route: '/', role: 'guest', lang: 'ar', theme: 'dark', viewport: 'mobile', fullPage: false, titleAr: 'الرئيسية — موبايل داكن' },
  { id: 'mobile-dashboard-ar-light', category: '08-mobile', route: '/app/dashboard', role: 'student', lang: 'ar', theme: 'light', viewport: 'mobile', fullPage: false, titleAr: 'لوحة الطالب — موبايل' },
  { id: 'mobile-dashboard-ar-dark', category: '08-mobile', route: '/app/dashboard', role: 'student', lang: 'ar', theme: 'dark', viewport: 'mobile', fullPage: false, titleAr: 'لوحة الطالب — موبايل داكن' },
  { id: 'mobile-lesson-ar-light', category: '08-mobile', route: '/app/lessons/l-py-vars', role: 'student', lang: 'ar', theme: 'light', viewport: 'mobile', fullPage: false, titleAr: 'الدرس — موبايل' },
  { id: 'mobile-exercise-ar-light', category: '08-mobile', route: '/app/exercises/ex-grade', role: 'student', lang: 'ar', theme: 'light', viewport: 'mobile', fullPage: false, titleAr: 'محرر الأكواد — موبايل' },
  { id: 'mobile-community-ar-light', category: '08-mobile', route: '/app/community', role: 'student', lang: 'ar', theme: 'light', viewport: 'mobile', fullPage: false, titleAr: 'المجتمع — موبايل' },
  { id: 'mobile-focus-ar-light', category: '08-mobile', route: '/app/focus', role: 'student', lang: 'ar', theme: 'light', viewport: 'mobile', fullPage: false, titleAr: 'التركيز — موبايل' },

  // 09 - School Tablet (768×1024 portrait & 1024×768 landscape @ 1.5x)
  { id: 'tablet-landing-ar-light', category: '09-tablet', route: '/', role: 'guest', lang: 'ar', theme: 'light', viewport: 'tabletPortrait', fullPage: false, titleAr: 'الرئيسية — تابلت طولي' },
  { id: 'tablet-dashboard-ar-light', category: '09-tablet', route: '/app/dashboard', role: 'student', lang: 'ar', theme: 'light', viewport: 'tabletLandscape', fullPage: false, titleAr: 'لوحة الطالب — تابلت أفقي' },
  { id: 'tablet-dashboard-ar-dark', category: '09-tablet', route: '/app/dashboard', role: 'student', lang: 'ar', theme: 'dark', viewport: 'tabletLandscape', fullPage: false, titleAr: 'لوحة الطالب — تابلت داكن' },
  { id: 'tablet-lesson-ar-light', category: '09-tablet', route: '/app/lessons/l-py-vars', role: 'student', lang: 'ar', theme: 'light', viewport: 'tabletPortrait', fullPage: false, titleAr: 'الدرس — تابلت طولي' },
  { id: 'tablet-exercise-ar-light', category: '09-tablet', route: '/app/exercises/ex-grade', role: 'student', lang: 'ar', theme: 'light', viewport: 'tabletLandscape', fullPage: false, titleAr: 'محرر الأكواد — تابلت أفقي' },
  { id: 'tablet-mock-live-ar-dark', category: '09-tablet', route: '/app/mock-exams/mock-1/live', role: 'student', lang: 'ar', theme: 'dark', viewport: 'tabletLandscape', fullPage: false, titleAr: 'وضع الامتحان — تابلت مدرسي' },
];

const VIEWPORTS = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 1.5, isMobile: false, hasTouch: false },
  mobile: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  tabletPortrait: { width: 768, height: 1024, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true },
  tabletLandscape: { width: 1024, height: 768, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true },
};

function findBrowserExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Could not find Chrome or Edge executable. Set CHROME_PATH env var.');
}

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) {
    return { width: 0, height: 0, bytes: buf.length };
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bytes: buf.length,
  };
}

function waitForServer(url, timeoutMs = 45000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      const req = http.get(url, (res) => {
        res.resume();
        if (res.statusCode && res.statusCode < 500) {
          resolve();
        } else {
          retry();
        }
      });
      req.on('error', retry);
      req.setTimeout(1500, () => {
        req.destroy();
        retry();
      });
    };
    const retry = () => {
      if (Date.now() - start > timeoutMs) {
        reject(new Error(`Timed out waiting for Vite server at ${url}`));
      } else {
        setTimeout(check, 400);
      }
    };
    check();
  });
}

async function ensureViteServer() {
  try {
    await waitForServer(BASE_URL, 1500);
    console.log(`[server] Reusing existing server at ${BASE_URL}`);
    return null;
  } catch {
    // Not running; spawn it.
  }

  const viteBin = path.join(FRONTEND_DIR, 'node_modules', 'vite', 'bin', 'vite.js');
  if (!fs.existsSync(viteBin)) {
    throw new Error(`Vite binary not found at ${viteBin}`);
  }

  console.log(`[server] Starting Vite dev server on ${BASE_URL}...`);
  const proc = spawn(
    process.execPath,
    [viteBin, '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
    {
      cwd: FRONTEND_DIR,
      env: { ...process.env, VITE_USE_MOCKS: 'true' },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
  proc.stderr.on('data', (chunk) => {
    const text = chunk.toString().trim();
    if (text) console.warn(`[vite] ${text}`);
  });
  await waitForServer(BASE_URL, 60000);
  console.log('[server] Vite dev server ready.');
  return proc;
}

async function hideDevSwitcherAndSettle(page, fullPage) {
  await page.addStyleTag({
    content: `
      /* Hide floating DevRoleSwitcher in exported presentation screenshots */
      div.fixed:has(button[aria-label="Dev Switcher"]),
      div.fixed:has(button[aria-label="أدوات التطوير"]) {
        display: none !important;
      }
      /* Force reveal animations visible */
      .reveal, .reveal-scale {
        opacity: 1 !important;
        transform: none !important;
        transition: none !important;
      }
      .study-bar {
        transform: scaleY(1) !important;
        transition: none !important;
      }
    `,
  });

  // Fallback hide in case :has() doesn't match a nested wrapper
  await page.evaluate(() => {
    const btn = document.querySelector(
      'button[aria-label="Dev Switcher"], button[aria-label="أدوات التطوير"]',
    );
    if (btn) {
      const container = btn.closest('div.fixed') || btn;
      container.style.setProperty('display', 'none', 'important');
    }
    document.querySelectorAll('.reveal, .reveal-scale').forEach((el) => {
      el.classList.add('is-visible');
    });
    document.querySelectorAll('.study-bar').forEach((el) => {
      const parent = el.parentElement;
      if (parent) parent.classList.add('bars-visible');
    });
  });

  // Wait for lazy MSW queries & skeletons to settle
  await page
    .waitForFunction(
      () => {
        const hasFallback = document.body.innerText.trim().length < 20;
        const skeletons = document.querySelectorAll('.animate-pulse');
        return !hasFallback && skeletons.length === 0;
      },
      { timeout: 6000 },
    )
    .catch(() => {});

  if (fullPage) {
    // Scroll down in steps to trigger lazy images/bars/sections, then return to top
    await page.evaluate(async () => {
      const maxH = document.documentElement.scrollHeight;
      for (let y = 0; y <= maxH; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 80));
      }
      document.querySelectorAll('.reveal, .reveal-scale').forEach((el) => {
        el.classList.add('is-visible');
      });
      document.querySelectorAll('[class*="bars-"], .bars-visible').forEach((el) => {
        el.classList.add('bars-visible');
      });
      window.scrollTo(0, 0);
    });
  } else {
    await page.evaluate(() => window.scrollTo(0, 0));
  }

  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });

  await page.waitForTimeout(fullPage ? 500 : 350);
}

async function run() {
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const onlyPattern = onlyArg ? onlyArg.slice('--only='.length).toLowerCase() : null;
  const activeShots = onlyPattern
    ? SHOTS.filter(
        (s) =>
          s.id.toLowerCase().includes(onlyPattern) ||
          s.category.toLowerCase().includes(onlyPattern) ||
          s.route.toLowerCase().includes(onlyPattern),
      )
    : SHOTS;

  if (activeShots.length === 0) {
    console.error(`No shots matched --only=${onlyPattern}`);
    process.exit(1);
  }

  fs.mkdirSync(SCREENSHOTS_ROOT, { recursive: true });
  const browserPath = findBrowserExecutable();
  console.log(`[browser] Using ${browserPath}`);

  const serverProc = await ensureViteServer();
  let browser;
  const results = [];
  const errors = [];

  // Preserve previous manifest entries when running --only
  let existingMap = new Map();
  if (onlyPattern && fs.existsSync(MANIFEST_PATH)) {
    try {
      const prev = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
      for (const item of prev.shots || []) {
        existingMap.set(item.id, item);
      }
    } catch {
      existingMap = new Map();
    }
  }

  try {
    browser = await chromium.launch({
      executablePath: browserPath,
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--font-render-hinting=none',
      ],
    });

    // Group shots by (role, lang, theme, viewport) so each context stays cleanly isolated
    const groups = new Map();
    for (const shot of activeShots) {
      const key = `${shot.role}|${shot.lang}|${shot.theme}|${shot.viewport}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(shot);
    }

    let completed = 0;
    for (const [key, groupShots] of groups.entries()) {
      const [role, lang, theme, viewportName] = key.split('|');
      const vp = VIEWPORTS[viewportName];
      const accountId = ACCOUNTS[role];

      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: vp.deviceScaleFactor,
        isMobile: vp.isMobile,
        hasTouch: vp.hasTouch,
        reducedMotion: 'reduce',
        serviceWorkers: 'allow',
      });

      await context.addInitScript(
        ({ initTheme, initLang, initAccountId }) => {
          try {
            window.localStorage.setItem('codebac.theme', initTheme);
            window.localStorage.setItem('codebac.lang', initLang);
            if (initAccountId) {
              window.sessionStorage.setItem('codebac.mockRefreshAccountId', initAccountId);
            } else {
              window.sessionStorage.removeItem('codebac.mockRefreshAccountId');
            }
          } catch {
            // ignore
          }
        },
        { initTheme: theme, initLang: lang, initAccountId: accountId },
      );

      const page = await context.newPage();
      page.setDefaultTimeout(20000);

      // Warm up MSW service worker once per context on /
      await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(800);

      // Wait for MSW worker registration so subsequent direct routes intercept API calls immediately
      await page
        .evaluate(async () => {
          if ('serviceWorker' in navigator) {
            await Promise.race([
              navigator.serviceWorker.ready,
              new Promise((r) => setTimeout(r, 4000)),
            ]);
          }
        })
        .catch(() => {});

      for (const shot of groupShots) {
        completed += 1;
        const catDir = path.join(SCREENSHOTS_ROOT, shot.category);
        fs.mkdirSync(catDir, { recursive: true });
        const relFile = `${shot.category}/${shot.id}.png`;
        const absFile = path.join(SCREENSHOTS_ROOT, relFile);

        const url = `${BASE_URL}${shot.route}`;
        process.stdout.write(
          `[${String(completed).padStart(2, '0')}/${activeShots.length}] ${shot.id} (${shot.route}) ... `,
        );
        try {
          await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 }).catch(() =>
            page.waitForLoadState('load', { timeout: 10000 }).catch(() => {}),
          );
          await hideDevSwitcherAndSettle(page, shot.fullPage);

          const finalPath = new URL(page.url()).pathname;
          if (
            shot.route !== '/not-found' &&
            shot.route !== '/403' &&
            shot.route !== '/503' &&
            (finalPath === '/login' && shot.role !== 'guest')
          ) {
            throw new Error(`Unexpected redirect to /login for role=${shot.role}`);
          }

          await page.screenshot({
            path: absFile,
            fullPage: shot.fullPage,
            animations: 'disabled',
          });

          const dim = readPngDimensions(absFile);
          const entry = {
            id: shot.id,
            category: shot.category,
            route: shot.route,
            finalPath,
            role: shot.role,
            lang: shot.lang,
            theme: shot.theme,
            viewport: shot.viewport,
            fullPage: shot.fullPage,
            titleAr: shot.titleAr,
            file: relFile,
            width: dim.width,
            height: dim.height,
            bytes: dim.bytes,
          };
          results.push(entry);
          existingMap.set(shot.id, entry);
          console.log(`OK (${dim.width}x${dim.height}, ${(dim.bytes / 1024).toFixed(0)} KB)`);
        } catch (err) {
          console.log(`FAILED: ${err.message}`);
          errors.push({ id: shot.id, route: shot.route, error: err.message });
        }
      }

      await context.close();
    }

    const allShots = Array.from(existingMap.values()).sort((a, b) =>
      a.file.localeCompare(b.file),
    );
    const totalBytes = allShots.reduce((acc, s) => acc + s.bytes, 0);
    const manifest = {
      generatedAt: new Date().toISOString(),
      totalShots: allShots.length,
      totalMB: Number((totalBytes / (1024 * 1024)).toFixed(2)),
      errorsCount: errors.length,
      shots: allShots,
    };
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
    console.log(
      `\n[done] Captured ${results.length}/${activeShots.length} shots (${manifest.totalMB} MB total). Manifest: ${MANIFEST_PATH}`,
    );
    if (errors.length > 0) {
      console.warn('[warnings] Some shots failed:', errors);
      process.exitCode = 1;
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (serverProc) {
      try {
        serverProc.kill('SIGTERM');
      } catch {
        // ignore
      }
    }
  }
}

run().catch((err) => {
  console.error('[fatal]', err);
  process.exit(1);
});

