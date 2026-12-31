# CodeBac Security Policy & Architecture

This document defines the frontend security controls implemented in `frontend/` and the mandatory backend API & hosting security contract required for production deployments.

---

## 1. Frontend Defense-in-Depth Controls

| Layer | Control | Implementation |
|---|---|---|
| **XSS & DOM Sinks** | Zero `dangerouslySetInnerHTML`, `eval()`, `new Function()`, `.innerHTML`, or `document.write()`; `react-markdown` runs with `skipHtml`. | Enforced continuously by `frontend/scripts/security-check.mjs` in CI. |
| **URL & Redirect Validation** | All external/resource links (`<a href>`) enforce `https:` (or single-slash app-relative paths) via `getSafeExternalUrl`; notification `actionUrl` navigation enforces portal-prefixed internal paths via `getSafeInternalPath`. | `frontend/src/lib/security/urls.ts`, `MarkdownContent.tsx`, `LessonPage.tsx`, `NotificationsBell.tsx`, `NotificationsPage.tsx` |
| **Prompt-Injection Beacon Defense** | External third-party Markdown `<img>` tags are blocked by default (`allowExternalImages = false`) in Codo AI responses and student Q&A posts to prevent LLM prompt-injection data exfiltration and student IP tracking. | `frontend/src/components/ui/MarkdownContent.tsx` |
| **Iframe Isolation** | Live HTML sandbox uses `sandbox=""`, `referrerPolicy="no-referrer"`, input length cap, and an inner `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:;">`. YouTube embeds enforce `youtube-nocookie.com` video-ID allowlisting, `sandbox`, minimal `allow`, and `strict-origin-when-cross-origin`. | `LandingSections.tsx`, `LessonPage.tsx`, `src/lib/utils/format.ts` |
| **API Client & Path Safety** | `VITE_API_BASE_URL` rejects remote `http://`, embedded credentials, and protocol-relative `//` URLs. All dynamic REST path parameters are validated & percent-encoded via `encodePathSegment`. State-changing requests (`POST`/`PUT`/`PATCH`/`DELETE` & `/auth/refresh`) attach `X-Requested-With: XMLHttpRequest` and enforce `AbortController` timeouts. | `frontend/src/lib/env.ts`, `frontend/src/lib/api/client.ts`, `features/*/api/*Api.ts` |
| **Auth & Shared-Device Hygiene** | Access tokens are stored strictly in JS memory (`inMemoryAccessToken`, never in `localStorage`/`sessionStorage`). Logout and session expiration purge all user-scoped `codebac.*` storage keys (drafts, notes, bookmarks, searches, active exams) and broadcast logout to sibling tabs via `BroadcastChannel('codebac.auth')`. | `frontend/src/lib/security/storage.ts`, `frontend/src/app/providers/AuthProvider.tsx` |
| **Production Build Isolation** | Compile-time `__ENABLE_MOCKS__` dead-code-eliminates MSW, mock handlers, test credentials, `DevRoleSwitcher`, and `/dev/components`, and removes `dist/mockServiceWorker.js` when `VITE_USE_MOCKS=false`. | `frontend/vite.config.ts`, `frontend/src/main.tsx` |
| **Strict Hash CSP & Headers** | Build-time SHA-256 hash CSP (`script-src 'self' 'sha256-...'` — zero `'unsafe-inline'`, zero `'unsafe-eval'`), non-inline Google Fonts loader, `Referrer-Policy`, and synchronized `dist/_headers`. | `frontend/index.html`, `frontend/vite.config.ts`, `frontend/public/_headers` |
| **CSV & Error Hygiene** | Audit log CSV exports neutralize formula prefixes (`=`, `+`, `-`, `@`, `|`, `%`, leading whitespace/tabs) and flatten embedded newlines. Unexpected JS runtime errors never leak raw `Error.message` internals to UI banners. | `frontend/src/lib/security/csv.ts`, `frontend/src/lib/api/errorMessages.ts` |
| **Secrets & Supply Chain** | `.gitignore` blocks `.env*`, keys, and credential files; `vite.config.ts` aborts builds if any `VITE_*` variable resembles a secret; CI runs `npm audit --audit-level=moderate` and `npm run security:check` + weekly Dependabot PRs. | `.gitignore`, `frontend/vite.config.ts`, `.github/workflows/ci.yml`, `.github/dependabot.yml` |

---

## 2. Mandatory Backend API Security Contract

The frontend relies on the backend API implementing the following controls in production:

### Authentication & Refresh Cookies
- **Short-lived Access Tokens:** Issue JWT access tokens with `<= 15 minute` lifetime; the frontend holds them solely in JS memory.
- **HttpOnly Refresh Cookie:** Deliver refresh tokens **only** via a cookie with:
  - Name: `__Host-codebac_rt` (requires `Secure`, `Path=/`, and no `Domain` attribute) or `Path=/api/v1/auth`
  - Flags: `HttpOnly; Secure; SameSite=Lax` (use `SameSite=None; Secure` **only** if frontend and backend live on different registrable domains, paired with strict `Origin` + `X-Requested-With` verification below).
- **Rotation & Reuse Detection:** Rotate refresh tokens on every `POST /api/v1/auth/refresh` and revoke the token family immediately if a previously used refresh token is replayed.
- **Session Teardown:** On `POST /api/v1/auth/logout` and `DELETE /api/v1/users/me`, revoke the server session, expire the refresh cookie, and return:
  ```http
  Clear-Site-Data: "cookies", "storage"
  ```

### CORS & CSRF Defense
- Configure an **exact origin allowlist** for `Access-Control-Allow-Origin` (never `*` when `Access-Control-Allow-Credentials: true` is set) and always return `Vary: Origin`.
- Include `X-Requested-With`, `Authorization`, `Content-Type`, `Accept-Language`, and `Idempotency-Key` in `Access-Control-Allow-Headers`.
- On all cookie-authenticated state-changing endpoints (`/api/v1/auth/refresh`, `/api/v1/auth/logout`, and mutations), verify:
  1. The `Origin` header (or `Referer` fallback) matches the trusted frontend origin allowlist, **and**
  2. The custom `X-Requested-With: XMLHttpRequest` header is present (forcing CORS preflight on cross-origin requests).

### Rate Limiting, Input Validation & Data Protection
- Enforce strict per-IP and per-account rate limits on `/auth/login`, `/auth/register/*`, `/auth/forgot-password`, `/auth/reset-password`, `/code/run`, and `/ai/tutor`, returning standard `429` + `Retry-After` seconds (handled automatically by the frontend client).
- Validate all admin-uploaded resource URLs (`diagram.url`, `file.url`, `youtubeUrl`, `actionUrl`) server-side using an `https:` scheme allowlist and SSRF protection (block private/link-local IP ranges when indexing AI knowledge sources).
- Sanitize/isolate untrusted code execution (`/code/run`) inside ephemeral, network-disabled containers with strict CPU, memory, and wall-clock limits.
- Never return stack traces, SQL errors, or internal hostnames in `ProblemDetails.detail`.

---

## 3. Hosting HTTP Security Headers

`frontend/dist/_headers` is generated automatically on every production build for **Cloudflare Pages** and **Netlify**. For **Nginx** or **Vercel**, mirror the exact headers generated in `frontend/dist/_headers`:

```nginx
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
# Copy the exact Content-Security-Policy line from frontend/dist/_headers after build
```

---

## 4. Secrets Handling & Vulnerability Reporting

- **Never** commit `.env`, `.env.local`, API keys, private keys, or credentials.
- **Never** prefix any secret with `VITE_` — all `VITE_*` variables are public in the browser bundle. Only store public configuration such as `VITE_API_BASE_URL` or `VITE_BASE_PATH` in `VITE_*` variables.
- **Reporting a Vulnerability:** Do not open a public GitHub issue for unpatched security bugs. Report privately to the CodeBac maintainers via GitHub Private Vulnerability Reporting on `Code-Bac/frontend`.

