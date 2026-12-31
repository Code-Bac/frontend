/// <reference types="vite/client" />

/**
 * Compile-time flag defined in `vite.config.ts`.
 * `false` for real production builds (`VITE_USE_MOCKS=false`), allowing Rolldown
 * to dead-code-eliminate MSW, mock handlers, test credentials, and dev-only routes.
 */
declare const __ENABLE_MOCKS__: boolean;

