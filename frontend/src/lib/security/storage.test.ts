import { describe, expect, it } from 'vitest';
import { purgeSensitiveClientStorage } from './storage';

describe('purgeSensitiveClientStorage', () => {
  it('clears user-scoped codebac keys while preserving UI preferences and unrelated keys', () => {
    window.localStorage.clear();
    window.sessionStorage.clear();

    // Preserved UI preferences
    window.localStorage.setItem('codebac.theme', 'dark');
    window.localStorage.setItem('codebac.lang', 'ar');
    window.localStorage.setItem('codebac.sidebarCollapsed', '1');
    window.localStorage.setItem('codebac.portalRailCollapsed', '1');
    window.localStorage.setItem('unrelated.key', 'keep');

    // Sensitive / user-scoped entries
    window.localStorage.setItem('codebac.exerciseDraft.u1.ex1', 'print("secret")');
    window.localStorage.setItem('codebac.lessonNotes.u1.l1', 'private note');
    window.localStorage.setItem('codebac.lessonBookmarks.u1', '["l1"]');
    window.localStorage.setItem('codebac.recentSearches.u1', '["loops"]');
    window.localStorage.setItem('codebac.focus.sessions.u1.2026-01-01', '[]');
    window.localStorage.setItem('codebac.community.saved.u1', '["p1"]');
    window.localStorage.setItem('codebac.activeMockExam.u1.g1.e1', '{"answers":{}}');

    window.sessionStorage.setItem('codebac.scrollState', '{}');
    window.sessionStorage.setItem('codebac.activeMockExam.u1.g1.e1', '{"answers":{}}');
    window.sessionStorage.setItem('other.session', 'keep');

    purgeSensitiveClientStorage();

    expect(window.localStorage.getItem('codebac.theme')).toBe('dark');
    expect(window.localStorage.getItem('codebac.lang')).toBe('ar');
    expect(window.localStorage.getItem('codebac.sidebarCollapsed')).toBe('1');
    expect(window.localStorage.getItem('codebac.portalRailCollapsed')).toBe('1');
    expect(window.localStorage.getItem('unrelated.key')).toBe('keep');

    expect(window.localStorage.getItem('codebac.exerciseDraft.u1.ex1')).toBeNull();
    expect(window.localStorage.getItem('codebac.lessonNotes.u1.l1')).toBeNull();
    expect(window.localStorage.getItem('codebac.lessonBookmarks.u1')).toBeNull();
    expect(window.localStorage.getItem('codebac.recentSearches.u1')).toBeNull();
    expect(window.localStorage.getItem('codebac.focus.sessions.u1.2026-01-01')).toBeNull();
    expect(window.localStorage.getItem('codebac.community.saved.u1')).toBeNull();
    expect(window.localStorage.getItem('codebac.activeMockExam.u1.g1.e1')).toBeNull();

    expect(window.sessionStorage.getItem('codebac.scrollState')).toBeNull();
    expect(window.sessionStorage.getItem('codebac.activeMockExam.u1.g1.e1')).toBeNull();
    expect(window.sessionStorage.getItem('other.session')).toBe('keep');
  });
});

