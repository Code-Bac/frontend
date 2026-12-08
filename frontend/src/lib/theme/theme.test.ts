import { describe, expect, it, vi } from 'vitest';
import { applyThemeToDocument, readStoredTheme, resolveTheme, writeStoredTheme } from './theme';

describe('theme utilities', () => {
  it('defaults to system when storage is empty or inaccessible', () => {
    expect(readStoredTheme()).toBe('system');

    const getSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Blocked');
    });
    expect(readStoredTheme()).toBe('system');
    getSpy.mockRestore();
  });

  it('writes safely even if storage throws', () => {
    const setSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(() => writeStoredTheme('dark')).not.toThrow();
    setSpy.mockRestore();
  });

  it('applies data-theme and meta color-scheme to document', () => {
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'color-scheme');
    document.head.appendChild(meta);

    expect(resolveTheme('dark')).toBe('dark');
    applyThemeToDocument('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(meta.getAttribute('content')).toBe('dark');

    applyThemeToDocument('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(meta.getAttribute('content')).toBe('light');

    meta.remove();
  });
});
