import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nextProvider } from 'react-i18next';
import i18n from '../../i18n';
import { LearningRoadmap } from './LearningRoadmap';

function mockMatchMedia(reducedMotion: boolean) {
  const original = window.matchMedia;
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes('prefers-reduced-motion') ? reducedMotion : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  return () => {
    window.matchMedia = original;
  };
}

describe('LearningRoadmap', () => {
  afterEach(async () => {
    vi.restoreAllMocks();
    if (i18n.language !== 'en') {
      await i18n.changeLanguage('en');
    }
  });

  it('defaults to 1st Baccalaureate milestones in English, switches cleanly to 2nd Baccalaureate, and opens modal preview', async () => {
    const user = userEvent.setup();
    const onOpenModal = vi.fn();

    render(
      <I18nextProvider i18n={i18n}>
        <LearningRoadmap onOpenModal={onOpenModal} />
      </I18nextProvider>,
    );

    expect(screen.getByText('Learning Roadmap')).toBeInTheDocument();
    expect(screen.getByText('Your Path to Baccalaureate CS')).toBeInTheDocument();

    const year1Tab = screen.getByRole('tab', { name: '1st Baccalaureate' });
    const year2Tab = screen.getByRole('tab', { name: '2nd Baccalaureate' });
    expect(year1Tab).toHaveAttribute('aria-selected', 'true');
    expect(year2Tab).toHaveAttribute('aria-selected', 'false');

    expect(screen.getAllByText('Digital Safety & Encryption').length).toBeGreaterThan(0);
    expect(screen.getAllByText('GenAI Prompts & Web Apps').length).toBeGreaterThan(0);

    await user.click(year2Tab);
    expect(year2Tab).toHaveAttribute('aria-selected', 'true');
    expect(year1Tab).toHaveAttribute('aria-selected', 'false');
    expect(screen.getAllByText('AI Ethics & Network Defense').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Machine Learning & LLMs').length).toBeGreaterThan(0);

    const previewButtons = screen.getAllByRole('button', { name: /preview/i });
    await user.click(previewButtons[previewButtons.length - 1]!);
    expect(onOpenModal).toHaveBeenCalledWith(
      'Machine Learning & LLMs',
      'Part 2 • Ch. 7 • Part 2 • AI Frontiers',
      'Supervised vs Unsupervised ML, Neural Networks backpropagation, next-token prediction & RLHF.',
      expect.stringContaining('Prompt'),
    );
  });

  it('updates scroll progression (0/4 -> 4/4), reveals cards, and scrolls smoothly on dot click', async () => {
    const restoreMedia = mockMatchMedia(false);
    const scrollToSpy = vi.fn();
    window.scrollTo = scrollToSpy;
    Object.defineProperty(window, 'innerWidth', { value: 1280, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });

    let topValue = 200;
    const { container } = render(
      <I18nextProvider i18n={i18n}>
        <LearningRoadmap onOpenModal={vi.fn()} />
      </I18nextProvider>,
    );

    try {
      const trackEl = container.querySelector('#tracks > div') as HTMLElement;
      Object.defineProperty(trackEl, 'offsetHeight', { value: 2120, configurable: true });
      trackEl.getBoundingClientRect = () =>
        ({
          top: topValue,
          bottom: topValue + 2120,
          left: 0,
          right: 1280,
          width: 1280,
          height: 2120,
        }) as DOMRect;

      // Scroll above track -> 0 / 4 revealed, unrevealed cards have aria-hidden="true" and tabIndex -1
      await act(async () => {
        fireEvent.scroll(window);
        await new Promise((r) => setTimeout(r, 40));
      });
      expect(screen.getByText('0 / 4')).toBeInTheDocument();
      const hiddenCards = container.querySelectorAll('.roadmap-card[aria-hidden="true"]');
      expect(hiddenCards.length).toBe(4);
      hiddenCards.forEach((card) => {
        expect(card.querySelector('button')).toHaveAttribute('tabindex', '-1');
      });

      // Scroll near the end of track -> 4 / 4 revealed
      topValue = -1300;
      await act(async () => {
        fireEvent.scroll(window);
        await new Promise((r) => setTimeout(r, 40));
      });

      expect(screen.getByText('4 / 4')).toBeInTheDocument();
      expect(container.querySelectorAll('.roadmap-card.is-revealed').length).toBe(4);
      expect(container.querySelectorAll('.roadmap-node.is-lit').length).toBe(4);

      const user = userEvent.setup();
      await user.click(screen.getAllByRole('button', { name: 'Step 2' })[0]!);
      expect(scrollToSpy).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'smooth' }));
    } finally {
      restoreMedia();
    }
  });

  it('initializes at 4/4 and uses instant scrolling under prefers-reduced-motion', async () => {
    const restoreMedia = mockMatchMedia(true);
    const scrollToSpy = vi.fn();
    window.scrollTo = scrollToSpy;
    Object.defineProperty(window, 'innerWidth', { value: 1280, configurable: true });

    try {
      const user = userEvent.setup();
      const { container } = render(
        <I18nextProvider i18n={i18n}>
          <LearningRoadmap onOpenModal={vi.fn()} />
        </I18nextProvider>,
      );

      expect(screen.getByText('4 / 4')).toBeInTheDocument();
      expect(container.querySelectorAll('.roadmap-card.is-revealed').length).toBe(4);

      await user.click(screen.getAllByRole('button', { name: 'Step 1' })[0]!);
      expect(scrollToSpy).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'auto' }));
    } finally {
      restoreMedia();
    }
  });

  it('renders localized Arabic roadmap headings cleanly and switches between Year 1 and Year 2', async () => {
    const user = userEvent.setup();
    await i18n.changeLanguage('ar');
    render(
      <I18nextProvider i18n={i18n}>
        <LearningRoadmap onOpenModal={vi.fn()} />
      </I18nextProvider>,
    );

    expect(screen.getByText('رحلة تعلّم البرمجة')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'سنة أولى بكالوريا' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getAllByText('أمان البيانات والـ Encryption').length).toBeGreaterThan(0);
    expect(screen.getAllByText('بناء Web Apps بالـ JS و AI').length).toBeGreaterThan(0);

    await user.click(screen.getByRole('tab', { name: 'سنة تانية بكالوريا' }));
    expect(screen.getByRole('tab', { name: 'سنة تانية بكالوريا' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getAllByText('الـ Machine Learning ونماذج LLMs').length).toBeGreaterThan(0);
  });
});
