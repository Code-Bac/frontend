# `<CodeBac/>` Frontend Structure

## File Structure

```text
frontend/
├── .env.example              # API URL & mock mode flags
├── index.html                # Entry HTML, theme/lang bootstrap & fonts
├── package.json              # Dependencies & scripts
├── vite.config.ts            # Vite, Tailwind v4 & Vitest config
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── mockServiceWorker.js  # MSW worker for offline/mock mode
├── scripts/                  # Codo mascot sprite generator scripts
└── src/
    ├── main.tsx              # App entry & MSW startup
    ├── App.tsx               # Providers + Router
    ├── app/
    │   ├── providers/        # Auth, Theme, Toast, QueryClient
    │   └── router/           # Routes, role guards & page titles
    ├── assets/codo/          # Codo WebP sprites
    ├── components/
    │   ├── codo/             # <Codo /> mascot rig & LED faces
    │   ├── layout/           # Shells (Student, Parent, Reviewer, Admin, Auth, Exam) + DevRoleSwitcher
    │   └── ui/               # Shared UI components (Button, Card, Modal, CodeEditor, Markdown...)
    ├── features/
    │   ├── landing/          # Landing page, Bento sections & legal pages
    │   ├── auth/             # Login, Register, Forgot/Reset password, error pages
    │   ├── student/          # Dashboard, Curriculum, Lessons, Exercises, Quizzes, Mock Exams, Community, Focus, Codo
    │   ├── parent/           # Read-only dashboard & weekly reports
    │   ├── reviewer/         # Revision queue, diffs & approval pages
    │   ├── admin/            # Dashboard, users, content, AI tools, moderation & audit log
    │   ├── notifications/    # Bell & notifications page (all roles)
    │   └── dev/              # /dev/components showcase
    ├── hooks/                # Shared hooks
    ├── i18n/
    │   ├── localeParity.test.ts
    │   └── locales/{en,ar}/  # admin, auth, common, errors, landing, parent, reviewer, student
    ├── lib/                  # API client, env, theme, validation & helpers
    ├── mocks/
    │   ├── data/             # Seed users, lessons, questions, parent & admin data
    │   ├── handlers/         # Mock API endpoints
    │   └── proposed/         # Draft mock endpoints
    ├── styles/
    │   ├── tokens.css        # Colors, surfaces, shadows & dark mode tokens
    │   └── globals.css       # Tailwind setup, animations & reduced-motion
    └── test/setup.ts         # Vitest + MSW setup
```

Each folder under `src/features/<domain>/` follows the same layout:
`pages/` → `hooks/` → `api/` → `components/` → `types.ts`

## Where to Edit

| What you want to change | Where to edit |
| --- | --- |
| Add or change a route | `src/app/router/index.tsx` & `src/app/router/RouteTitleSync.tsx` |
| Auth / role redirects | `src/app/router/guards.tsx` & `src/app/router/defaultRoute.ts` |
| Colors, shadows, dark mode | `src/styles/tokens.css` |
| Animations & global CSS | `src/styles/globals.css` |
| UI text (EN & AR) | `src/i18n/locales/en/<name>.json` & `src/i18n/locales/ar/<name>.json` |
| Shared buttons, inputs, modals | `src/components/ui/` |
| Sidebars, headers, shells | `src/components/layout/` |
| Codo mascot & expressions | `src/components/codo/` & `src/assets/codo/` |
| Landing page sections | `src/features/landing/` |
| Student pages | `src/features/student/pages/` |
| Parent pages | `src/features/parent/pages/` |
| Reviewer pages | `src/features/reviewer/pages/` |
| Admin pages | `src/features/admin/pages/` |
| Real API calls | `src/features/<domain>/api/` & `src/lib/api/client.ts` |
| Mock API responses | `src/mocks/handlers/` |
| Mock users & seed data | `src/mocks/data/` |
| Env / API base URL | `frontend/.env` (from `.env.example`) & `src/lib/env.ts` |
