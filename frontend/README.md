# `<CodeBac/>` Frontend — Developer Guide

React 19 + TypeScript (strict) + Vite 8 + Tailwind CSS v4 app for Egypt's Baccalaureate Computer Science platform.

> Looking for the quick overview? See the root [`README.md`](../README.md).

## 1. Run Locally

Requires **Node.js 20+** and **npm**.

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

### Environment Variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api/v1` | Backend REST API base URL |
| `VITE_USE_MOCKS` | `true` | Enables MSW in the browser (`false` uses the real backend) |
| `VITE_SKIP_EMAIL_VERIFICATION` | matches `VITE_USE_MOCKS` | Override email verification bypass (`true` / `false`). Leave unset in production so `VITE_USE_MOCKS=false` enforces verification. |
| `VITE_BASE_PATH` | `/` | Public base path (auto-set by GitHub Pages CI for subpath deploys) |

### Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite dev server with MSW mocks |
| `npm run build` | Type-check (`tsc -b`) and build production bundle to `dist/` |
| `npm run preview` | Serve `dist/` locally |
| `npm run lint` | Run ESLint |
| `npm run format:check` | Check Prettier formatting |
| `npm run test` | Run Vitest + React Testing Library suite |

---

## 2. How `src/` Is Organized

```text
src/
├── main.tsx                # Starts MSW (if enabled) and mounts <App />
├── App.tsx                 # AppProviders + AppRouterProvider
├── app/
│   ├── providers/          # QueryClient, Theme, Auth, Toast, StudyFocus
│   └── router/             # Route tree, GuestOnly/RoleGuard, TitleSync, ScrollManager
├── assets/codo/            # Transparent WebP sprites for the Codo mascot
├── components/
│   ├── codo/               # Reusable <Codo /> rig + perspective-matched LED faces
│   ├── layout/             # Role shells (Student/Parent/Reviewer/Admin/Exam/Auth) + DevRoleSwitcher
│   └── ui/                 # Design-system primitives (Button, Card, Modal, CodeEditor, Markdown...)
├── features/               # Feature-sliced domains (each has api/ + hooks/ + components/ + pages/)
│   ├── landing/            # /, /privacy, /terms (Sandbox, Codo Bento, Parent Bento, Flashcards)
│   ├── auth/               # /login, /register, /verify-email, /forgot-password, /reset-password, /403, /503
│   ├── student/            # /app/* (curriculum, lessons, IDE exercises, quizzes, exams, Codo, Focus, community)
│   ├── parent/             # /parent/* (read-only progress & printable weekly reports)
│   ├── reviewer/           # /reviewer/* (revision queue, diffs, preview & approval)
│   ├── admin/              # /admin/* (analytics, users, content, AI tools, moderation, audit log)
│   ├── notifications/      # Shared bell & notifications page for all 4 roles
│   └── dev/                # /dev/components UI showcase (dev/mock mode only)
├── hooks/                  # Shared hooks (useDebouncedUrlSearch, useUnsavedChangesGuard)
├── i18n/
│   ├── index.ts            # i18next config
│   ├── localeParity.test.ts # Fails if EN/AR keys, {{placeholders}}, or array lengths drift
│   └── locales/{en,ar}/    # admin, auth, common, errors, landing, parent, reviewer, student
├── lib/
│   ├── api/                # Shared fetch client, error message mapper & common types
│   ├── code/               # Editor language definitions
│   ├── env.ts              # Typed env reader
│   ├── theme/              # Light/Dark/System persistence
│   ├── validation/         # Password rules
│   └── utils/              # cn(), format helpers
├── mocks/
│   ├── browser.ts / server.ts # MSW browser worker & Vitest node server
│   ├── devSession.ts       # Dev Role Switcher state & error simulators
│   ├── data/               # Seeded users, lessons, exercises, quizzes, parent & admin data
│   ├── handlers/           # Mock REST endpoints matching features/*/api/
│   └── proposed/           # Draft endpoints (notifications & extra portal features)
├── styles/
│   ├── tokens.css          # Semantic color, surface, shadow & dark-mode variables
│   └── globals.css         # Tailwind v4 setup, @theme tokens, animations & reduced-motion
└── test/setup.ts           # Vitest + RTL + MSW test setup
```

---

## 3. How to Work With the Codebase

### Data Flow
```text
Page (features/<role>/pages/*.tsx)
  → Hook (features/<role>/hooks/*.ts — TanStack Query)
    → API (features/<role>/api/*.ts)
      → HTTP Client (lib/api/client.ts)
        → MSW Handler (mocks/handlers/*.ts)  [when VITE_USE_MOCKS=true]
        → Real Backend (VITE_API_BASE_URL)   [when VITE_USE_MOCKS=false]
```

### Common Workflows

1. **Add a new page:**
   - Create `src/features/<domain>/pages/MyPage.tsx`.
   - Lazy-import and register it inside `src/app/router/index.tsx` under the right `RoleGuard`.
   - Add its localized title in `src/app/router/RouteTitleSync.tsx`.
2. **Add or edit UI text:**
   - Update **both** `src/i18n/locales/en/<ns>.json` and `src/i18n/locales/ar/<ns>.json` using the same keys and `{{placeholders}}`.
   - Run `npm test` to confirm `localeParity.test.ts` passes.
   - Wrap inline English code/terms inside Arabic prose with `dir="ltr"` isolation (e.g. `InlineCodeText`).
3. **Add a new API endpoint:**
   - Add the typed method in `src/features/<domain>/api/*.ts` and matching query/mutation hook in `hooks/*.ts`.
   - Mirror the mock route in `src/mocks/handlers/*.ts` so dev mode and Vitest keep working.
4. **Styling & theming:**
   - Always use semantic CSS variables from `src/styles/tokens.css` (`var(--bg)`, `var(--surface)`, `var(--text)`, `var(--border)`, etc.) — avoid hardcoded light-only colors so Light/Dark mode stays intact.
   - Use logical spacing utilities (`ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`) so Arabic RTL mirrors automatically.
   - Guard continuous animations with `prefers-reduced-motion`.
5. **Switch to a real backend:**
   - Set `VITE_USE_MOCKS=false` and `VITE_API_BASE_URL=...` in `.env` and rebuild. `main.tsx` automatically skips starting MSW.

---

## 4. Mock Accounts & Dev Tools

In dev/mock mode, use the floating **Dev Switcher** pill (bottom-start corner) to switch roles, open `/dev/components`, or simulate `Offline`, `Cold start`, `Rate limit`, and `Session expired`.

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

Token link shortcuts in mock mode:
- `/verify-email?token=valid` / `?token=expired`
- `/reset-password?token=valid` / `?token=expired`

---

## 5. Before Opening a PR

```bash
npm run test
npm run lint
npm run build
```

- Keep `package-lock.json` in sync whenever `package.json` changes (GitHub Actions runs `npm ci`).
- Test both **EN/LTR** and **AR/RTL**, plus **Light** and **Dark** themes, for UI changes.
- Verify no horizontal overflow on mobile (`390px`) and tablet (`768px` / `1024px`).

---

## 6. Route Reference

- **Public / Auth / System:** `/`, `/privacy`, `/terms`, `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`, `/403`, `/503`, `*` (404), `/dev/components` (dev only)
- **Student (`/app/*`):** `welcome`, `dashboard`, `curriculum`, `lessons/:lessonId`, `exercises/:exerciseId`, `quizzes`, `quizzes/:quizId`, `quizzes/:quizId/attempts/:attemptId`, `mock-exams`, `mock-exams/:examId`, `mock-exams/:examId/live`, `mock-exams/:examId/attempts/:attemptId`, `question-bank`, `glossary`, `focus`, `community`, `community/new`, `community/:postId`, `leaderboard`, `progress`, `achievements`, `notifications`, `profile`
- **Parent (`/parent/*`):** `/parent`, `reports`, `notifications`, `profile`
- **Reviewer (`/reviewer/*`):** `/reviewer`, `revisions/:revisionId`, `history`, `notifications`, `profile`
- **Admin (`/admin/*`):** `/admin`, `users`, `content/:type`, `content/:type/new`, `content/:type/:id`, `revisions`, `revisions/:revisionId`, `ai-questions`, `ai-sources`, `community`, `audit-log`, `notifications`, `profile`
