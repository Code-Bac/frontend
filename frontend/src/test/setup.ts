import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { preloadAllNamespaces } from '../i18n';
import { setAccessToken } from '../lib/api/client';
import { resetMockAdminState } from '../mocks/data/adminData';
import { resetMockParentState } from '../mocks/data/parentData';
import { resetMockStudentState } from '../mocks/data/studentData';
import { resetMockAuthState } from '../mocks/handlers/auth';
import { resetMockNotificationsState } from '../mocks/proposed/notifications';
import { server } from '../mocks/server';

beforeAll(async () => {
  await preloadAllNamespaces();
  server.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  cleanup();
  setAccessToken(null);
  resetMockAuthState();
  resetMockStudentState();
  resetMockAdminState();
  resetMockParentState();
  resetMockNotificationsState();
  server.resetHandlers();
  window.localStorage.clear();
  window.sessionStorage.clear();
});

afterAll(() => {
  server.close();
});

if (typeof window.matchMedia !== 'function') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

if (typeof window.IntersectionObserver === 'undefined') {
  class MockIntersectionObserver implements IntersectionObserver {
    readonly root = null;
    readonly rootMargin = '';
    readonly scrollMargin = '';
    readonly thresholds = [];
    disconnect() {}
    observe() {}
    takeRecords() {
      return [];
    }
    unobserve() {}
  }
  window.IntersectionObserver = MockIntersectionObserver;
}

if (typeof HTMLDialogElement !== 'undefined') {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  }
}
