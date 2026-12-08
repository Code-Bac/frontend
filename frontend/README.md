# `<CodeBac/>` Frontend

Interactive study platform frontend for Egypt's Baccalaureate Computer Science and Programming curriculum, built with React, TypeScript (strict), Vite, Tailwind CSS v4 (CSS token-driven), TanStack Query, React Router, react-hook-form + Zod, react-i18next (EN + Egyptian Arabic RTL), CodeMirror 6, and MSW.

## Getting Started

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

When `VITE_USE_MOCKS=true` (or in dev mode), use the floating **Dev Switcher** pill at the bottom-start corner to switch roles (`Guest`, `Student`, `Student (First login)`, `Admin`), open `/dev/components`, or simulate system states (`Offline`, `Cold start`, `Rate limit`, `Session expired`).

| Scenario | Email | Password |
| --- | --- | --- |
| Student (Returning) | `youssef@codebac.eg` | `BacStudent@2026` |
| Student (First login) | `salma@codebac.eg` | `BacStudent@2026` |
| Admin | `admin@codebac.eg` | `BacAdmin@2026` |
| Email not verified (`403`) | `unverified@codebac.eg` | `BacStudent@2026` |
| Account suspended (`403`) | `suspended@codebac.eg` | `BacStudent@2026` |
| Account locked (`429`) | `locked@codebac.eg` | `BacStudent@2026` |
| Rate limited (`429`) | `ratelimit@codebac.eg` | `BacStudent@2026` |

Verify & reset token behaviors in mock mode:
- `/verify-email?token=valid` → verified success
- `/verify-email?token=expired` → expired/invalid link with resend
- `/reset-password?token=valid` → reset password form
- `/reset-password?token=expired` → invalid/expired token state

## Key Phase 1 Routes

- `/` — Ported landing page (Light/Dark, EN/AR RTL)
- `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password` — Auth suite
- `/403`, `/503`, `*` (404) — System error pages
- `/dev/components` — Shared UI component showcase (dev/mock mode only)
- `/app/...` — Student shell & lazy-loaded role routes
- `/admin/...` — Admin shell & lazy-loaded role routes

