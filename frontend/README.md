# `<CodeBac/>` Frontend

Interactive study platform frontend for Egypt's Baccalaureate Computer Science and Programming curriculum, built with React, TypeScript (strict), Vite, Tailwind CSS v4 (CSS token-driven), TanStack Query, React Router, react-hook-form + Zod, react-i18next (EN + Egyptian Arabic RTL), CodeMirror 6, and MSW.

## Getting Started

Requires **Node.js 20+** and **npm**.

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api/v1` | Base path/URL for REST API requests |
| `VITE_USE_MOCKS` | `true` | Enables Mock Service Worker (MSW) in the browser |
| `VITE_SKIP_EMAIL_VERIFICATION` | matches `VITE_USE_MOCKS` | Optional override for skipping registration email verification (`true` / `false`). Leave unset in production builds so `VITE_USE_MOCKS=false` automatically enforces email verification. |

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite dev server with MSW mocks enabled |
| `npm run build` | Type-check (`tsc -b`) and build production bundle |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across all TypeScript/React files |
| `npm run format:check` | Check Prettier formatting |
| `npm run test` | Run Vitest + React Testing Library suite |

## Mock Accounts & Dev Tools

When `VITE_USE_MOCKS=true` (or in dev mode), use the floating **Dev Switcher** pill at the bottom-start corner to switch roles (`Guest`, `Student`, `Student (First login)`, `Parent`, `Reviewer`, `Admin`), open `/dev/components`, or simulate system states (`Offline`, `Cold start`, `Rate limit`, `Session expired`).

| Scenario | Email | Password |
| --- | --- | --- |
| Student (1st Bac, Returning) | `youssef@codebac.eg` | `BacStudent@2026` |
| Student (2nd Bac, Returning) | `ziad@codebac.eg` | `BacStudent@2026` |
| Student (First login) | `salma@codebac.eg` | `BacStudent@2026` |
| Parent | `parent@codebac.eg` | `BacParent@2026` |
| Reviewer | `reviewer@codebac.eg` | `BacReviewer@2026` |
| Admin | `admin@codebac.eg` | `BacAdmin@2026` |
| Email not verified (`403`) | `unverified@codebac.eg` | `BacStudent@2026` |
| Account suspended (`403`) | `suspended@codebac.eg` | `BacStudent@2026` |
| Account locked (`429`) | `locked@codebac.eg` | `BacStudent@2026` |

Verify & reset token behaviors in mock mode:
- `/verify-email?token=valid` → verified success
- `/verify-email?token=expired` → expired/invalid link with resend
- `/reset-password?token=valid` → reset password form
- `/reset-password?token=expired` → invalid/expired token state

## Navigating the App (All Routes)

### Public, Auth & System
- `/` — Public landing page (Light/Dark, EN/AR RTL, interactive Sandbox, Codo AI Tutor Bento, Parent Portal Bento, 3D Flashcards)
- `/privacy`, `/terms` — Legal pages
- `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password` — Auth suite
- `/403`, `/503`, `*` (404) — System error pages
- `/dev/components` — Shared UI component showcase (dev/mock mode only)

### Student Portal (`/app/*`)
- `/app/welcome` — First-login onboarding & Parent linking code
- `/app/dashboard` — Main student dashboard
- `/app/curriculum` — Curriculum map
- `/app/lessons/:lessonId` — Lesson reader, notes, summary & Codo AI Tutor drawer
- `/app/exercises/:exerciseId` — CodeMirror 6 coding exercise & AI review
- `/app/quizzes`, `/app/quizzes/:quizId`, `/app/quizzes/:quizId/attempts/:attemptId` — Quizzes & attempt results
- `/app/mock-exams`, `/app/mock-exams/:examId`, `/app/mock-exams/:examId/live`, `/app/mock-exams/:examId/attempts/:attemptId` — Timed mock exams
- `/app/question-bank` — Practice question bank
- `/app/glossary` — Bilingual CS glossary
- `/app/focus` — Focus & Study Timer with Web Audio soundscapes
- `/app/community`, `/app/community/new`, `/app/community/:postId` — Student Q&A community
- `/app/leaderboard`, `/app/progress`, `/app/achievements`, `/app/notifications`, `/app/profile`

### Parent Portal (`/parent/*`)
- `/parent` — Read-only student progress dashboard
- `/parent/reports` — Printable weekly progress report
- `/parent/notifications`, `/parent/profile`

### Reviewer Portal (`/reviewer/*`)
- `/reviewer` — Pending content revisions queue
- `/reviewer/revisions/:revisionId` — Diff & approval workspace
- `/reviewer/history`, `/reviewer/notifications`, `/reviewer/profile`

### Admin Portal (`/admin/*`)
- `/admin` — Admin analytics dashboard
- `/admin/users` — User management drawer
- `/admin/content/:type`, `/admin/content/:type/new`, `/admin/content/:type/:id` — Curriculum content manager & editor
- `/admin/revisions`, `/admin/revisions/:revisionId` — Revisions queue
- `/admin/ai-questions`, `/admin/ai-sources` — AI question generator & knowledge sources
- `/admin/community`, `/admin/audit-log`, `/admin/notifications`, `/admin/profile`
