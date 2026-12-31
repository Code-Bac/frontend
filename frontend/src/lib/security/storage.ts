const PRESERVED_LOCAL_STORAGE_KEYS = new Set([
  'codebac.theme',
  'codebac.lang',
  'codebac.sidebarCollapsed',
  'codebac.portalRailCollapsed',
]);

const CODEBAC_KEY_PREFIX = 'codebac.';
export const AUTH_BROADCAST_CHANNEL = 'codebac.auth';

function clearStorageWithPrefix(storage: Storage, preservedKeys?: ReadonlySet<string>): void {
  const keysToRemove: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (
      key &&
      key.startsWith(CODEBAC_KEY_PREFIX) &&
      (!preservedKeys || !preservedKeys.has(key))
    ) {
      keysToRemove.push(key);
    }
  }
  for (const key of keysToRemove) {
    storage.removeItem(key);
  }
}

/**
 * Purges all user-scoped CodeBac data (drafts, notes, bookmarks, searches, active exams,
 * focus sessions, scroll state) from Web Storage on logout or session expiry — protecting
 * students on shared school/lab devices while preserving non-sensitive theme/language prefs.
 */
export function purgeSensitiveClientStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    clearStorageWithPrefix(window.localStorage, PRESERVED_LOCAL_STORAGE_KEYS);
  } catch {
    // Storage disabled or unavailable.
  }
  try {
    clearStorageWithPrefix(window.sessionStorage);
  } catch {
    // Storage disabled or unavailable.
  }
}

/**
 * Notifies sibling browser tabs that the user logged out so they immediately drop
 * in-memory tokens and cached React Query state.
 */
export function broadcastAuthLogout(): void {
  if (typeof BroadcastChannel !== 'function') return;
  try {
    const channel = new BroadcastChannel(AUTH_BROADCAST_CHANNEL);
    channel.postMessage({ type: 'LOGOUT' });
    channel.close();
  } catch {
    // BroadcastChannel unavailable in restricted contexts.
  }
}

