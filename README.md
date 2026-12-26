# `<CodeBac/>` Frontend

Interactive Computer Science learning platform for the **Egyptian Baccalaureate** (Arabic RTL / English LTR, Light & Dark modes).

- **Live App:** https://code-bac.github.io/frontend/
- **UI/UX Presentation:** https://code-bac.github.io/frontend/presentation/

## Run Locally

Requires **Node.js 20+** and **npm**.

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. MSW mocks are enabled by default (`VITE_USE_MOCKS=true`), so everything works without a backend.

To connect a real backend later, update `frontend/.env`:

```env
VITE_API_BASE_URL=https://your-api.example.com/api/v1
VITE_USE_MOCKS=false
```

## Project Structure

```text
.
├── .github/workflows/deploy-frontend-pages.yml   # GitHub Pages auto-deploy
├── presentation/                                 # Defense deck, case study & PDFs
└── frontend/                                     # React + TypeScript + Vite app
    ├── public/                                   # Favicon, icons & MSW worker
    ├── scripts/                                  # Codo mascot sprite scripts
    └── src/
        ├── app/
        │   ├── providers/                        # Auth, Theme, Toast & Query providers
        │   └── router/                           # Route tree, guards & title sync
        ├── assets/codo/                          # Codo mascot WebP sprites
        ├── components/
        │   ├── codo/                             # <Codo /> rig & LED face expressions
        │   ├── layout/                           # Shells for Student/Parent/Reviewer/Admin + Dev Switcher
        │   └── ui/                               # Shared primitives (Button, Card, Modal, CodeEditor...)
        ├── features/
        │   ├── landing/                          # Public landing page, Bento sections & legal pages
        │   ├── auth/                             # Login, Register, Forgot/Reset Password, Error pages
        │   ├── student/                          # Lessons, IDE exercises, Quizzes, Mock Exams, Community, Focus
        │   ├── parent/                           # Read-only dashboard & printable reports
        │   ├── reviewer/                         # Revision queue, diff & approval flow
        │   ├── admin/                            # Dashboard, users, content, AI & moderation
        │   ├── notifications/                    # Shared bell & notifications page
        │   └── dev/                              # /dev/components showcase (dev only)
        ├── hooks/                                # Shared React hooks
        ├── i18n/locales/{en,ar}/                 # Matched EN & AR translations
        ├── lib/                                  # API client, env, theme & helpers
        ├── mocks/                                # MSW mock handlers & seed data
        └── styles/                               # tokens.css (design tokens) & globals.css
```

Each folder inside `features/` follows the same pattern:
`pages/` → `hooks/` → `api/` → `lib/api/client.ts` → **MSW mock** or **real backend**.

## Navigating the App

In dev/mock mode, click the floating **Dev Switcher** pill (bottom-start corner) to jump between roles instantly.

| Portal | Main Route | Demo Login | Password |
| --- | --- | --- | --- |
| **Public & Auth** | `/` | — | — |
| **Student (1st Bac)** | `/app/dashboard` | `youssef@codebac.eg` | `BacStudent@2026` |
| **Student (2nd Bac)** | `/app/dashboard` | `ziad@codebac.eg` | `BacStudent@2026` |
| **Student (Onboarding)** | `/app/welcome` | `salma@codebac.eg` | `BacStudent@2026` |
| **Parent** | `/parent` | `parent@codebac.eg` | `BacParent@2026` |
| **Reviewer** | `/reviewer` | `reviewer@codebac.eg` | `BacReviewer@2026` |
| **Admin** | `/admin` | `admin@codebac.eg` | `BacAdmin@2026` |

## Where to Edit

| Task | Path |
| --- | --- |
| Add/edit routes | `frontend/src/app/router/index.tsx` |
| Change colors or dark mode | `frontend/src/styles/tokens.css` |
| Edit EN / AR text | `frontend/src/i18n/locales/{en,ar}/` (update both!) |
| Edit shared UI components | `frontend/src/components/ui/` |
| Edit API calls or mocks | `frontend/src/features/<role>/api/` & `frontend/src/mocks/` |

## Scripts

```bash
cd frontend
npm test        # Vitest + Testing Library (includes EN/AR parity test)
npm run lint    # ESLint
npm run build   # Type-check & production build
npm run preview # Preview dist/ locally
```

> Keep `frontend/package-lock.json` synced when changing dependencies (`npm ci` runs in GitHub Actions). For full route lists and extra details, see [`frontend/README.md`](./frontend/README.md) and [`presentation/README.md`](./presentation/README.md).
