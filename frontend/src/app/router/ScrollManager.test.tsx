import { render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ScrollManager } from './ScrollManager';

describe('ScrollManager', () => {
  it('restores saved scroll position on pending reload for the matching route', async () => {
    window.sessionStorage.setItem(
      'codebac.scrollState',
      JSON.stringify({ routeKey: '/app/curriculum', y: 640 }),
    );
    window.sessionStorage.setItem('codebac.restoreScroll', '1');

    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 2400,
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 800,
    });
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={['/app/curriculum']}>
        <ScrollManager />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(scrollSpy).toHaveBeenCalledWith({ top: 640, behavior: 'instant' });
    });
    expect(window.sessionStorage.getItem('codebac.restoreScroll')).toBeNull();
    scrollSpy.mockRestore();
  });

  it('does not restore scroll position for a different route', () => {
    window.sessionStorage.setItem(
      'codebac.scrollState',
      JSON.stringify({ routeKey: '/admin', y: 500 }),
    );
    window.sessionStorage.setItem('codebac.restoreScroll', '1');
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={['/app/curriculum']}>
        <ScrollManager />
      </MemoryRouter>,
    );

    expect(scrollSpy).not.toHaveBeenCalled();
    scrollSpy.mockRestore();
  });
});

