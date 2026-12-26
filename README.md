# `<CodeBac/>` Frontend

Interactive Computer Science learning platform for the **Egyptian Baccalaureate** curriculum — featuring a bilingual (Arabic RTL / English LTR) landing page, interactive Python/Web/SQL browser sandbox, **Codo** AI study companion, Focus Timer with Web Audio soundscapes, and dedicated portals for **Students**, **Parents**, **Reviewers**, and **Admins**.

## Table of Contents

- [Live Deployments](#live-deployments)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Full Repository File Structure](#full-repository-file-structure)
- [Architecture Overview](#architecture-overview)
- [Navigating the App (Routes & Portals)](#navigating-the-app-routes--portals)
- [Demo Accounts (Mock Mode)](#demo-accounts-mock-mode)
- [Common Team Tasks ("Where Do I Edit?")](#common-team-tasks-where-do-i-edit)
- [Scripts, Testing & Deployment](#scripts-testing--deployment)

---

## Live Deployments

| Surface | URL |
| --- | --- |
| **Web App (Team Repo)** | https://code-bac.github.io/frontend/ |
| **UI/UX Presentation Deck & Case Study** | https://code-bac.github.io/frontend/presentation/ |

> Deployed automatically via GitHub Actions on every push to `main` touching `frontend/`, `presentation/`, or `.github/workflows/deploy-frontend-pages.yml`.

---

## Tech Stack

- **Core:** React 19, TypeScript (strict), Vite 8, React Router 7
- **Styling & Design System:** Tailwind CSS v4 + CSS semantic tokens (`tokens.css` / `globals.css`) supporting Light/Dark themes and Arabic RTL / English LTR
- **State & Data:** TanStack Query v5, `react-hook-form` + Zod v4
- **i18n:** `i18next` + `react-i18next` (8 matched `en`/`ar` JSON namespaces)
- **Code & Content:** CodeMirror 6 (`@codemirror/lang-python`), `react-markdown` + `remark-gfm`
- **Mocking & Tests:** Mock Service Worker (MSW v3), Vitest, React Testing Library, ESLint, Prettier

---

## Quick Start

Requires **Node.js 20+** (CI uses Node 24) and **npm**.

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

> MSW is enabled by default (`VITE_USE_MOCKS=true`), so authentication, AI Tutor (**Codo**), code execution, and all 4 role portals work offline without a backend server.

To connect a real backend API later, set these in `frontend/.env`:

```env
VITE_API_BASE_URL=https://your-api.example.com/api/v1
VITE_USE_MOCKS=false
```

---

## Full Repository File Structure

```text
.
├── .github/
│   └── workflows/
│       └── deploy-frontend-pages.yml   # CI: builds frontend/, copies 404.html & presentation/, deploys to Pages
├── README.md                           # You are here
├── frontend/                           # Main React + TypeScript + Vite application
│   ├── .env.example                    # Environment variable template
│   ├── index.html                      # HTML entry (theme/lang pre-paint script, Google Fonts, favicon)
│   ├── package.json                    # Scripts & dependencies (lockfile: package-lock.json)
│   ├── vite.config.ts                  # Vite + Tailwind v4 + chunk splitting + Vitest config (uses VITE_BASE_PATH)
│   ├── eslint.config.js                # ESLint flat config
│   ├── .prettierrc                     # Prettier formatting rules
│   ├── README.md                       # Frontend-specific docs, env vars & error-testing accounts
│   ├── public/
│   │   ├── favicon.svg
│   │   ├── icons.svg
│   │   └── mockServiceWorker.js        # MSW browser service worker (registered relative to BASE_URL)
│   ├── scripts/
│   │   ├── build-codo-assets.py        # Builds layered transparent WebP sprites for Codo
│   │   └── build-codo-blank-screen.py  # Generates blank glossy-screen sprite for reactive LED faces
│   └── src/
│       ├── main.tsx                    # App bootstrap + conditional MSW startup
│       ├── App.tsx                     # Root composition (AppProviders + AppRouterProvider)
│       ├── app/                        # Application shell, providers & routing
│       │   ├── providers/
│       │   │   ├── AppProviders.tsx    # Wraps QueryClient, Theme, Auth, Toast, StudyFocus
│       │   │   ├── AuthProvider.tsx    # Session state, login/logout, dev role switching
│       │   │   ├── ThemeProvider.tsx   # Light/Dark/System theme persistence
│       │   │   └── ToastProvider.tsx   # Global toast notification queue
│       │   └── router/
│       │       ├── index.tsx           # Full route tree + basename (import.meta.env.BASE_URL)
│       │       ├── guards.tsx          # GuestOnly & RoleGuard route protection
│       │       ├── defaultRoute.ts     # Role -> landing route helper
│       │       ├── RootChrome.tsx      # Shared top-level banners, modal, scroll & title sync
│       │       ├── RouteTitleSync.tsx  # Dynamic localized document.title per route
│       │       ├── ScrollManager.tsx   # Scroll restoration & hash navigation
│       │       ├── RouteFallback.tsx   # Lazy-load Suspense fallback
│       │       └── RouteErrorElement.tsx
│       ├── assets/
│       │   └── codo/                   # Layered WebP sprites (body, blank body, waving/gesture hands, avatar)
│       ├── components/                 # Shared reusable UI & layouts
│       │   ├── codo/                   # Reusable <Codo /> mascot rig, expressions & choreography
│       │   │   ├── Codo.tsx            # Layered 3D mascot (mood, reaction, expression, sizes)
│       │   │   ├── CodoFace.tsx        # Perspective-matched glowing LED SVG expressions (6 reactive faces)
│       │   │   ├── codo.css            # Compositor-only animations & reduced-motion guards
│       │   │   └── index.ts
│       │   ├── layout/                 # Role shells & shared chrome
│       │   │   ├── StudentShell.tsx    # Student sidebar, header, search, CodoProvider & Focus pill
│       │   │   ├── ParentShell.tsx     # Parent portal shell
│       │   │   ├── ReviewerShell.tsx   # Reviewer portal shell
│       │   │   ├── AdminShell.tsx      # Admin portal shell
│       │   │   ├── PortalBezelShell.tsx # Shared dark-bezel collapsible rail used by Parent/Reviewer/Admin
│       │   │   ├── ExamShell.tsx       # Distraction-free live mock exam layout
│       │   │   ├── AuthLayout.tsx      # Login/Register/Auth page shell
│       │   │   ├── SystemLayout.tsx    # 403/404/503 error page layout
│       │   │   ├── AccountProfileView.tsx # Shared account profile/password/delete view
│       │   │   ├── DevRoleSwitcher.tsx # Floating dev/mock role & state simulator pill
│       │   │   ├── LanguageToggle.tsx  # EN <-> AR (RTL) switcher
│       │   │   ├── ThemeToggle.tsx     # Light <-> Dark switcher
│       │   │   ├── NetworkBanners.tsx  # Offline / cold-start banners
│       │   │   └── SessionExpiredModal.tsx
│       │   └── ui/                     # Design system primitives (re-exported via index.ts)
│       │       ├── Button.tsx, Card.tsx, Chip.tsx, Input.tsx, Select.tsx, Textarea.tsx
│       │       ├── Checkbox.tsx, Switch.tsx, Tabs.tsx, Table.tsx, Pagination.tsx
│       │       ├── Modal.tsx, Drawer.tsx, Tooltip.tsx, Toast.tsx, Skeleton.tsx
│       │       ├── ProgressBar.tsx, EmptyState.tsx, ErrorState.tsx, BrandLogo.tsx
│       │       ├── CodeEditor.tsx      # CodeMirror 6 editor wrapper
│       │       ├── MarkdownContent.tsx # Safe react-markdown + GFM renderer
│       │       └── ClayAvatar.tsx / SoftClayAvatarSvg.tsx / avatarPresets.ts / softClayAvatars.ts
│       ├── features/                   # Domain-sliced feature modules (api / hooks / components / pages)
│       │   ├── landing/                # Public landing page (/) & legal pages (/privacy, /terms)
│       │   │   ├── LandingPage.tsx, LandingSections.tsx, HeroSection.tsx, LandingFooter.tsx
│       │   │   ├── LearningRoadmap.tsx # Scroll-driven 1st/2nd Bac curriculum roadmap
│       │   │   ├── KodoBentoSection.tsx # Interactive Codo AI Tutor demo Bento section
│       │   │   ├── ParentBentoSection.tsx # Interactive Parent Portal demo Bento section
│       │   │   ├── InlineCodeText.tsx  # Bidi-safe inline LTR code token renderer
│       │   │   ├── LegalPage.tsx       # /privacy & /terms
│       │   │   └── landingData.ts      # Landing cards, presets, flashcards, FAQs, testimonials
│       │   ├── auth/                   # Auth suite & system errors
│       │   │   ├── api/authApi.ts
│       │   │   ├── components/PasswordChecklist.tsx
│       │   │   ├── hooks/useResendVerification.ts
│       │   │   └── pages/              # Login, Register, VerifyEmail, ForgotPassword, ResetPassword, SystemError
│       │   ├── student/                # Student Portal (/app/*)
│       │   │   ├── api/studentApi.ts
│       │   │   ├── hooks/useStudentQueries.ts
│       │   │   ├── types.ts
│       │   │   ├── codo/               # Floating CodoLauncher, CodoChatDrawer, codoStore, useCodoChat
│       │   │   ├── community/          # Social Q&A composer, post/reply cards, code tools, discovery rail
│       │   │   ├── focus/              # Focus timer context, sound catalog & Web Audio engine
│       │   │   ├── data/               # egyptLocations.json (governorates/cities) + license & README
│       │   │   ├── utils/gradeScope.ts # Strict 1st/2nd Baccalaureate content scoping helpers
│       │   │   ├── components/         # CurriculumJourney accordion, AssessmentAttemptRunner, GlobalSearchOverlay, MiniFocusPill, etc.
│       │   │   └── pages/              # Welcome, Dashboard, Curriculum, Lesson, Exercise, Quizzes, QuizTaking, MockExams, QuestionBank, Glossary, FocusStudio, Community, Leaderboard, Progress, Achievements, AssessmentResultView, Profile
│       │   ├── parent/                 # Parent Portal (/parent/*)
│       │   │   ├── api/parentApi.ts, hooks/useParentQueries.ts, types.ts
│       │   │   ├── components/ParentPerformanceCharts.tsx
│       │   │   └── pages/              # ParentDashboardPage, ParentReportsPage, ParentProfilePage
│       │   ├── reviewer/               # Reviewer Portal (/reviewer/*)
│       │   │   ├── api/reviewerApi.ts, hooks/useReviewerQueries.ts, types.ts
│       │   │   ├── components/         # RevisionDiffValue, StudentContentPreview
│       │   │   └── pages/              # ReviewerQueuePage, ReviewerRevisionDetailPage, ReviewerHistoryPage, ReviewerProfilePage
│       │   ├── admin/                  # Admin Portal (/admin/*)
│       │   │   ├── api/adminApi.ts, hooks/useAdminQueries.ts, types.ts
│       │   │   ├── components/         # Content/assessment/curriculum form sections, MarkdownEditorField, QuestionOptionsEditor, AdminStatusChip
│       │   │   ├── utils/              # auditLabels.ts, contentFormHelpers.ts
│       │   │   └── pages/              # Dashboard, Users, ContentManager, ContentEditor, RevisionsQueue, Revision, AiQuestions, AiSources, Community, AuditLog, Profile
│       │   ├── notifications/          # Shared notification bell & /notifications page across all 4 roles
│       │   └── dev/
│       │       └── ComponentsShowcasePage.tsx # /dev/components UI showcase (dev/mock mode only)
│       ├── hooks/                      # Generic reusable hooks (useDebouncedUrlSearch, useUnsavedChangesGuard)
│       ├── i18n/                       # i18next config, localeParity.test.ts & EN/AR JSON files
│       │   └── locales/{en,ar}/        # admin, auth, common, errors, landing, parent, reviewer, student
│       ├── lib/                        # Framework-agnostic utilities
│       │   ├── env.ts                  # Typed Vite env accessors (VITE_API_BASE_URL, VITE_USE_MOCKS, ...)
│       │   ├── api/                    # Fetch client (client.ts), errorMessages.ts, shared types.ts
│       │   ├── code/languages.ts       # Code editor language definitions
│       │   ├── theme/theme.ts          # Theme resolution & localStorage persistence
│       │   ├── validation/password.ts  # Password rule validators
│       │   └── utils/                  # cn.ts, format.ts
│       ├── mocks/                      # MSW mock backend (used when VITE_USE_MOCKS=true)
│       │   ├── browser.ts / server.ts  # Browser worker (dev/demo) & Node server (Vitest)
│       │   ├── devSession.ts           # Dev Role Switcher session & simulated error toggles
│       │   ├── data/                   # Seeded accounts, student, parent & admin datasets
│       │   ├── handlers/               # REST handlers: auth, student, parent, reviewer, admin
│       │   └── proposed/               # Draft endpoints (notifications, extra parent/admin endpoints)
│       ├── styles/
│       │   ├── tokens.css              # Color, surface, shadow, easing & dark-mode semantic tokens
│       │   └── globals.css             # Tailwind v4 setup, @theme mapping, animations & reduced-motion
│       └── test/
│           └── setup.ts                # Vitest + Testing Library + MSW server setup
└── presentation/                       # Standalone UI/UX presentation & export package
    ├── README.md                       # Instructions for viewing & regenerating exports
    ├── index.html                      # Presentation hub page (deployed at /presentation/)
    ├── defense/                        # 25-slide graduation defense deck (index.html + PDF)
    ├── portfolio/                      # Editorial case study & gallery (index.html + PDF)
    ├── assets/
    │   ├── favicon.svg
    │   └── screenshots/                # 01-landing/ through 09-tablet/ captures
    └── scripts/                        # Playwright capture & PDF export scripts (capture.mjs, build-exports.mjs)
```

---

## Architecture Overview

Each feature under `frontend/src/features/<domain>/` follows a consistent slice pattern:

```text
User / Route (app/router/index.tsx)
   └── Role Shell (components/layout/*Shell.tsx)
          └── Feature Page (features/<domain>/pages/*.tsx)
                 └── TanStack Query Hook (features/<domain>/hooks/*.ts)
                        └── API Module (features/<domain>/api/*.ts)
                               └── Shared HTTP Client (lib/api/client.ts)
                                      ├── VITE_USE_MOCKS=true  ──► MSW Handlers (mocks/handlers/*.ts)
                                      └── VITE_USE_MOCKS=false ──► Real Backend API (VITE_API_BASE_URL)
```

- **Strict Per-Grade Scoping:** Student views scope curriculum, exercises, quizzes, and mock exams to the student's Baccalaureate grade (`features/student/utils/gradeScope.ts`).
- **Bilingual & Bidi Safety:** Every UI string lives in both `i18n/locales/en/*.json` and `i18n/locales/ar/*.json` and is checked for exact key/placeholder/array-length parity by `src/i18n/localeParity.test.ts`. Inline English code tokens inside Arabic prose use `dir="ltr"` isolation (e.g. `InlineCodeText.tsx`).
- **Theme & Motion Safety:** Colors come from semantic CSS variables in `src/styles/tokens.css`, switching cleanly between Light and Dark via `data-theme="dark"`. Animations respect `prefers-reduced-motion`.

---

## Navigating the App (Routes & Portals)

### Instant Role Switching (Dev Switcher)
In dev/mock mode, click the floating **Dev Switcher** pill in the bottom-start corner to switch between `Guest`, `Student`, `Student (First login)`, `Parent`, `Reviewer`, and `Admin`, jump to `/dev/components`, or simulate `Offline`, `Cold start`, `Rate limit`, and `Session expired` states.

### Route Map

| Area | Route(s) | Description |
| --- | --- | --- |
| **Public & Legal** | `/`, `/privacy`, `/terms` | Landing page (Sandbox, Codo AI Bento, Parent Bento, 3D Flashcards), legal pages |
| **Auth & System** | `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`, `/403`, `/503`, `*` (404) | Full authentication flow and system error screens |
| **Dev Showcase** | `/dev/components` | Shared UI primitive catalog (dev/mock mode only) |
| **Student Portal** | `/app/welcome`, `/app/dashboard`, `/app/curriculum`, `/app/lessons/:lessonId`, `/app/exercises/:exerciseId`, `/app/quizzes`, `/app/quizzes/:quizId`, `/app/mock-exams`, `/app/mock-exams/:examId/live`, `/app/question-bank`, `/app/glossary`, `/app/focus`, `/app/community`, `/app/leaderboard`, `/app/progress`, `/app/achievements`, `/app/notifications`, `/app/profile` | Complete student learning experience with Codo AI drawer, live IDE exercises, timed exams & Focus Studio |
| **Parent Portal** | `/parent`, `/parent/reports`, `/parent/notifications`, `/parent/profile` | Read-only progress monitoring & printable weekly report (no student code/chats exposed) |
| **Reviewer Portal** | `/reviewer`, `/reviewer/revisions/:revisionId`, `/reviewer/history`, `/reviewer/notifications`, `/reviewer/profile` | Content revision diffing, previewing & approval workflow |
| **Admin Portal** | `/admin`, `/admin/users`, `/admin/content/:type`, `/admin/revisions`, `/admin/ai-questions`, `/admin/ai-sources`, `/admin/community`, `/admin/audit-log`, `/admin/notifications`, `/admin/profile` | Analytics, user & content management, AI question/source management, moderation & audit logs |

---

## Demo Accounts (Mock Mode)

| Role | Email | Password |
| --- | --- | --- |
| Student (1st Bac, Returning) | `youssef@codebac.eg` | `BacStudent@2026` |
| Student (2nd Bac, Returning) | `ziad@codebac.eg` | `BacStudent@2026` |
| Student (First-login onboarding) | `salma@codebac.eg` | `BacStudent@2026` |
| Parent | `parent@codebac.eg` | `BacParent@2026` |
| Reviewer | `reviewer@codebac.eg` | `BacReviewer@2026` |
| Admin | `admin@codebac.eg` | `BacAdmin@2026` |

Error-state test accounts (`unverified@`, `suspended@`, `locked@`) and token links (`/verify-email?token=valid|expired`, `/reset-password?token=valid|expired`) are documented in [`frontend/README.md`](./frontend/README.md).

---

## Common Team Tasks ("Where Do I Edit?")

| Goal | File(s) to Open |
| --- | --- |
| Add or modify a route | `frontend/src/app/router/index.tsx` + `RouteTitleSync.tsx` |
| Change colors, shadows, or dark mode tokens | `frontend/src/styles/tokens.css` & `globals.css` |
| Edit Arabic or English copy | `frontend/src/i18n/locales/{ar,en}/<namespace>.json` (keep both in sync!) |
| Update shared UI components (Button, Modal, Card, etc.) | `frontend/src/components/ui/` |
| Modify Codo's animations or facial expressions | `frontend/src/components/codo/` |
| Connect or update an API endpoint | `frontend/src/features/<domain>/api/*.ts` + matching `frontend/src/mocks/handlers/*.ts` |
| Change seeded mock students, lessons, or questions | `frontend/src/mocks/data/*.ts` |
| Update the Landing Page sections | `frontend/src/features/landing/` |
| Regenerate presentation screenshots or PDFs | `presentation/README.md` & `presentation/scripts/` |

---

## Scripts, Testing & Deployment

Run all app commands from `frontend/`:

```bash
cd frontend
npm run dev           # Start Vite dev server with MSW mocks enabled
npm run test          # Run Vitest + React Testing Library suite (includes i18n parity checks)
npm run lint          # Run ESLint
npm run format:check  # Check Prettier formatting
npm run build         # Type-check (tsc -b) and build production bundle into dist/
npm run preview       # Preview dist/ locally
```

### Important Notes for the Team
- **Keep `frontend/package-lock.json` in sync** whenever updating `frontend/package.json` — GitHub Actions uses `npm ci`, which fails on lockfile mismatches.
- **Keep `en/` and `ar/` locales matched** — `src/i18n/localeParity.test.ts` fails CI/tests on missing keys, mismatched `{{placeholders}}`, or array-length drift.
- **GitHub Pages builds** automatically set `VITE_BASE_PATH` to the repository subpath, copy `dist/index.html` to `dist/404.html` for SPA refreshes, and publish `presentation/` under `/presentation/`.

See [`frontend/README.md`](./frontend/README.md) and [`presentation/README.md`](./presentation/README.md) for more details.
