import { act, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import i18n from '../../i18n';
import { CodoBentoSection } from './CodoBentoSection';
import { ParentBentoSection } from './ParentBentoSection';

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <MemoryRouter>
      <I18nextProvider i18n={i18n}>{ui}</I18nextProvider>
    </MemoryRouter>,
  );
}

describe('CodoBentoSection', () => {
  afterEach(async () => {
    vi.useRealTimers();
    if (i18n.language !== 'en') {
      await i18n.changeLanguage('en');
    }
  });

  it('renders immediately visible without scroll-reveal opacity traps and isolates inline code tokens', () => {
    const { container } = renderWithProviders(<CodoBentoSection />);

    expect(container.querySelector('.reveal, .reveal-scale')).toBeNull();
    expect(
      screen.getByRole('heading', { name: /Ask Codo Anytime While You Study/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/for i in range\(1, 6\):/)).toBeInTheDocument();

    const codeBlock = container.querySelector('pre');
    expect(codeBlock).toHaveAttribute('dir', 'ltr');

    const isolatedTokens = container.querySelectorAll('span[dir="ltr"]');
    expect(isolatedTokens.length).toBeGreaterThan(0);

    const registerLink = screen.getByRole('link', { name: /Try full Codo inside CodeBac/i });
    expect(registerLink).toHaveAttribute('href', '/register');
  });

  it('switches modes with a 500ms thinking transition and updates Codo status', () => {
    vi.useFakeTimers();
    renderWithProviders(<CodoBentoSection />);

    const reviewBtn = screen.getByRole('button', { name: /Review My Code/i });
    fireEvent.click(reviewBtn);

    // Active mode pill and user question update immediately while reply thinks for 500ms
    expect(reviewBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Why does my factorial code print 24 instead of 120/i)).toBeInTheDocument();
    expect(screen.getByText(/Checking curriculum/i)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/drafting your answer/i);

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(screen.getByText(/Answer ready with source/i)).toBeInTheDocument();
    expect(screen.getByText(/What went well/i)).toBeInTheDocument();
    expect(screen.getByText(/How to improve/i)).toBeInTheDocument();

    // Clicking source citation pill toggles verified state
    const sourceBtn = screen.getByRole('button', { name: /Source:/i });
    expect(sourceBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(sourceBtn);
    expect(sourceBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Curriculum citation verified/i)).toBeInTheDocument();

    // Rapid switch + reset mid-timer cancels pending state cleanly
    fireEvent.click(screen.getByRole('button', { name: /Summarize Lesson/i }));
    expect(screen.getByRole('status')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Reset demo conversation/i }));
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByText(/for i in range\(1, 6\):/)).toBeInTheDocument();

    // Switch to Summarize Lesson
    fireEvent.click(screen.getByRole('button', { name: /Summarize Lesson/i }));
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByText(/Quick Exam Trap/i)).toBeInTheDocument();

    // Switch to Step-by-Step Hint
    fireEvent.click(screen.getByRole('button', { name: /Step-by-Step Hint/i }));
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByText(/walk through it step by step/i)).toBeInTheDocument();
  });

  it('answers custom typed questions (including for loops with word boundaries) and updates header badge', () => {
    vi.useFakeTimers();
    renderWithProviders(<CodoBentoSection />);

    const input = screen.getByLabelText(/Ask Codo a demo question/i);
    fireEvent.change(input, { target: { value: 'How do I filter rows in SQL?' } });
    fireEvent.submit(input.closest('form')!);

    expect(screen.getByTestId('codo-header-mode-badge')).toHaveTextContent('Quick Question');
    expect(screen.getByText(/How do I filter rows in SQL\?/)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(screen.getByText(/SELECT name, score/)).toBeInTheDocument();

    // Advertised `for` topic matches directly, while words like "comfortable" do not match `table`
    fireEvent.change(input, { target: { value: 'Explain for range in python' } });
    fireEvent.submit(input.closest('form')!);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByText(/for i in range\(1, 6\):/)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'How can I stay comfortable before exams?' } });
    fireEvent.submit(input.closest('form')!);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByText(/Great question!/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reset demo conversation/i }));
    expect(screen.getByTestId('codo-header-mode-badge')).toHaveTextContent('Explain Concept');
    expect(screen.getByText(/for i in range\(1, 6\):/)).toBeInTheDocument();
  });

  it('renders natural Arabic copy with isolated LTR code tokens', async () => {
    await i18n.changeLanguage('ar');
    const { container } = renderWithProviders(<CodoBentoSection />);

    expect(
      screen.getByRole('heading', { name: /محتاج مساعدة؟ اسأل كودو/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /شرح مفهوم/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(container.querySelector('span[dir="ltr"]')).toBeInTheDocument();
  });

  it('shows Codo intro speech bubble on first hover, cycles 5 reactions on re-hover/tap, and hides while thinking', async () => {
    vi.useFakeTimers();
    const { container } = renderWithProviders(<CodoBentoSection />);

    const mascotBtn = screen.getByRole('button', { name: /Interact with Codo/i });
    const getRig = () => container.querySelector('[data-codo="rig"]');

    expect(screen.queryByTestId('codo-speech-bubble')).not.toBeInTheDocument();

    // First hover -> introduces himself with greet reaction & greet face
    fireEvent.mouseEnter(mascotBtn);
    expect(screen.getByTestId('codo-speech-bubble')).toHaveTextContent(
      /Hi! I'm Codo, your AI study assistant/i,
    );
    expect(getRig()).toHaveAttribute('data-reaction', 'greet');
    expect(container.querySelector('[data-codo-part="face"]')).toHaveAttribute(
      'data-expression',
      'greet',
    );

    // Mouse leave hides after 180ms grace timer
    fireEvent.mouseLeave(mascotBtn);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.queryByTestId('codo-speech-bubble')).not.toBeInTheDocument();

    // Second hover -> advances to celebrate reaction with isolated Python token
    fireEvent.mouseEnter(mascotBtn);
    const bubble2 = screen.getByTestId('codo-speech-bubble');
    expect(bubble2).toHaveTextContent(/Ready to solve Python exercises together/i);
    expect(bubble2.querySelector('span[dir="ltr"]')).toHaveTextContent('Python');
    expect(getRig()).toHaveAttribute('data-reaction', 'celebrate');

    // Direct click while engaged cycles immediately to curious -> hop -> peek
    fireEvent.click(mascotBtn);
    expect(getRig()).toHaveAttribute('data-reaction', 'curious');
    fireEvent.click(mascotBtn);
    expect(getRig()).toHaveAttribute('data-reaction', 'hop');
    fireEvent.click(mascotBtn);
    expect(getRig()).toHaveAttribute('data-reaction', 'peek');

    // Switching chat mode pauses the hover bubble during 500ms thinking and switches face to think
    fireEvent.click(screen.getByRole('button', { name: /Review My Code/i }));
    expect(screen.queryByTestId('codo-speech-bubble')).not.toBeInTheDocument();
    expect(container.querySelector('[data-codo-part="face"]')).toHaveAttribute(
      'data-expression',
      'think',
    );
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByTestId('codo-speech-bubble')).toBeInTheDocument();

    // Switch to Arabic and verify intro text wraps cleanly
    vi.useRealTimers();
    await i18n.changeLanguage('ar');
    fireEvent.click(mascotBtn); // wraps from peek -> greet (index 0)
    expect(screen.getByTestId('codo-speech-bubble')).toHaveTextContent(
      /أهلاً! أنا كودو، المساعد الذكي بتاعك/,
    );
  });

  it('does not double-advance on first touch tap and supports keyboard focus/blur', () => {
    const { container } = renderWithProviders(<CodoBentoSection />);
    const mascotBtn = screen.getByRole('button', { name: /Interact with Codo/i });
    const getRig = () => container.querySelector('[data-codo="rig"]');

    // Simulate mobile first tap: pointerDown -> focus -> click stays on index 0 (greet)
    fireEvent.pointerDown(mascotBtn);
    fireEvent.focus(mascotBtn);
    fireEvent.click(mascotBtn);
    expect(getRig()).toHaveAttribute('data-reaction', 'greet');
    expect(screen.getByTestId('codo-speech-bubble')).toHaveTextContent(
      /Hi! I'm Codo, your AI study assistant/i,
    );

    // Second tap advances cleanly to index 1 (celebrate)
    fireEvent.pointerDown(mascotBtn);
    fireEvent.click(mascotBtn);
    expect(getRig()).toHaveAttribute('data-reaction', 'celebrate');

    // Blur dismisses speech bubble; next keyboard focus shows index 2 (curious)
    fireEvent.blur(mascotBtn);
    expect(screen.queryByTestId('codo-speech-bubble')).not.toBeInTheDocument();
    fireEvent.focus(mascotBtn);
    expect(getRig()).toHaveAttribute('data-reaction', 'curious');
  });

  it('tracks mouse cursor gaze via CSS variables and resets on leave (skipped under reduced motion)', () => {
    const rafSpy = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((cb: FrameRequestCallback) => {
        cb(0);
        return 1;
      });

    try {
      const { container } = renderWithProviders(<CodoBentoSection />);
      const tiltEl = screen.getByTestId('codo-mascot-tilt');
      const stageCard = tiltEl.closest('.lg\\:col-span-5') as HTMLDivElement;
      expect(stageCard).toBeTruthy();

      vi.spyOn(stageCard, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        top: 0,
        width: 400,
        height: 400,
        right: 400,
        bottom: 400,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      });

      fireEvent.pointerMove(stageCard, { pointerType: 'mouse', clientX: 400, clientY: 0 });
      expect(tiltEl.style.getPropertyValue('--codo-gaze-x')).toBe('7.00px');
      expect(tiltEl.style.getPropertyValue('--codo-gaze-y')).toBe('-5.00px');

      fireEvent.pointerLeave(stageCard);
      expect(tiltEl.style.getPropertyValue('--codo-gaze-x')).toBe('0px');
      expect(tiltEl.style.getPropertyValue('--codo-gaze-y')).toBe('0px');

      // Reduced motion skips pointer tilt & gaze updates
      const mmSpy = vi.spyOn(window, 'matchMedia').mockReturnValue({
        matches: true,
        media: '(prefers-reduced-motion: reduce)',
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      });
      try {
        fireEvent.pointerMove(stageCard, { pointerType: 'mouse', clientX: 400, clientY: 0 });
        expect(tiltEl.style.getPropertyValue('--codo-gaze-x')).toBe('0px');
        expect(tiltEl.style.getPropertyValue('--codo-gaze-y')).toBe('0px');
      } finally {
        mmSpy.mockRestore();
      }
      expect(container.querySelector('[data-codo="rig"]')).toHaveAttribute(
        'data-expression',
        'happy',
      );
    } finally {
      rafSpy.mockRestore();
    }
  });
});

describe('ParentBentoSection', () => {
  afterEach(async () => {
    vi.useRealTimers();
    if (i18n.language !== 'en') {
      await i18n.changeLanguage('en');
    }
  });

  it('renders KPIs, updates selected day summary on bar click, and cycles demo linking codes', () => {
    const { container } = renderWithProviders(<ParentBentoSection />);

    expect(container.querySelector('.reveal, .reveal-scale')).toBeNull();
    expect(
      screen.getByRole('heading', { name: /Track Progress Without Micromanaging/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('68%')).toBeInTheDocument();
    expect(screen.getByText('82%')).toBeInTheDocument();
    expect(screen.getByText('45%')).toBeInTheDocument();

    // Default active day is Thursday
    expect(screen.getByText(/Thursday: 55 min studied/i)).toBeInTheDocument();

    // Click Monday bar
    const monBtn = screen.getByRole('button', { name: /Monday: 30 min studied/i });
    fireEvent.click(monBtn);
    expect(monBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Monday: 30 min studied/i)).toBeInTheDocument();

    // Cycle demo linking codes
    const codeEl = screen.getByTestId('parent-demo-code');
    expect(codeEl).toHaveAttribute('dir', 'ltr');
    expect(codeEl).toHaveTextContent('CB-4829-EG');

    const genBtn = screen.getByRole('button', { name: /Generate Demo Code/i });
    fireEvent.click(genBtn);
    expect(codeEl).toHaveTextContent('CB-7104-EG');

    fireEvent.click(genBtn);
    expect(codeEl).toHaveTextContent('CB-2951-EG');

    fireEvent.click(genBtn);
    expect(codeEl).toHaveTextContent('CB-4829-EG');
  });

  it('renders Arabic Parent Portal copy cleanly with LTR code isolation', async () => {
    await i18n.changeLanguage('ar');
    renderWithProviders(<ParentBentoSection />);

    expect(
      screen.getByRole('heading', { name: /تابع تقدّم ابنك أو بنتك بوضوح ومن غير تدخّل/ }),
    ).toBeInTheDocument();
    expect(screen.getByText(/الخميس: 55 دقيقة مذاكرة/)).toBeInTheDocument();
    expect(screen.getByTestId('parent-demo-code')).toHaveAttribute('dir', 'ltr');
  });
});

