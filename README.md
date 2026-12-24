# `<CodeBac/>` Frontend

Interactive Computer Science learning platform for the **Egyptian Baccalaureate** curriculum — featuring a bilingual (Arabic RTL / English LTR) landing page, interactive Python/Web/SQL browser sandbox, **Codo** AI study companion, and dedicated portals for **Students**, **Parents**, **Reviewers**, and **Admins**.

## Repository Structure

| Path | Description |
| --- | --- |
| [`frontend/`](./frontend) | Main React + TypeScript + Vite application ([`frontend/README.md`](./frontend/README.md)) |
| [`presentation/`](./presentation) | UI/UX defense deck, portfolio case study, and exported PDFs ([`presentation/README.md`](./presentation/README.md)) |
| [`.github/workflows/`](./.github/workflows) | GitHub Actions deployment workflow for presentation pages |

## Quick Start (Run Locally)

Requires **Node.js 20+** and **npm**.

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

> Mock Service Worker (MSW) is enabled by default (`VITE_USE_MOCKS=true`), so the entire app—including auth, AI Tutor (Codo), code execution, and all 4 role portals—works offline without a backend server.

## Navigating the App

### 1. Instant Role Switching (Dev Switcher)
In dev/mock mode, click the floating **Dev Switcher** pill in the bottom-start corner to jump between roles (`Guest`, `Student`, `Student (First login)`, `Parent`, `Reviewer`, `Admin`), inspect `/dev/components`, or simulate network/error states (`Offline`, `Cold start`, `Rate limit`, `Session expired`).

### 2. Main Portals & Routes

| Area | Entry Route | Key Pages |
| --- | --- | --- |
| **Public & Auth** | `/` | Landing page (`/`), `/privacy`, `/terms`, `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password` |
| **Student Portal** | `/app/dashboard` | `/app/curriculum`, `/app/lessons/:lessonId`, `/app/exercises/:exerciseId`, `/app/quizzes`, `/app/mock-exams`, `/app/question-bank`, `/app/glossary`, `/app/focus`, `/app/community`, `/app/leaderboard`, `/app/progress`, `/app/achievements`, `/app/profile`, `/app/welcome` |
| **Parent Portal** | `/parent` | Read-only progress dashboard (`/parent`), `/parent/reports`, `/parent/profile`, `/parent/notifications` |
| **Reviewer Portal** | `/reviewer` | Revision review queue (`/reviewer`), `/reviewer/revisions/:revisionId`, `/reviewer/history`, `/reviewer/profile` |
| **Admin Portal** | `/admin` | Overview (`/admin`), `/admin/users`, `/admin/content/:type`, `/admin/revisions`, `/admin/ai-questions`, `/admin/ai-sources`, `/admin/community`, `/admin/audit-log`, `/admin/profile` |

### 3. Demo Accounts (Mock Mode)

| Role | Email | Password |
| --- | --- | --- |
| Student (1st Bac, Returning) | `youssef@codebac.eg` | `BacStudent@2026` |
| Student (2nd Bac, Returning) | `ziad@codebac.eg` | `BacStudent@2026` |
| Student (First-login onboarding) | `salma@codebac.eg` | `BacStudent@2026` |
| Parent | `parent@codebac.eg` | `BacParent@2026` |
| Reviewer | `reviewer@codebac.eg` | `BacReviewer@2026` |
| Admin | `admin@codebac.eg` | `BacAdmin@2026` |

## Testing & Build

```bash
cd frontend
npm test        # Run Vitest + React Testing Library suite
npm run lint    # Run ESLint
npm run build   # Type-check (tsc -b) and build production bundle
npm run preview # Preview the production build locally
```

See [`frontend/README.md`](./frontend/README.md) for environment variables, formatting scripts, and mock error-testing accounts.

