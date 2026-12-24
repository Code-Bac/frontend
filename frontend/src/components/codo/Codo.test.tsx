import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Codo } from './Codo';

describe('Codo mascot component', () => {
  it('renders layered 3D sprites for medium and larger sizes and stays decorative without a label', () => {
    const { container } = render(<Codo size="md" mood="wave" showGlyphs interactive />);

    const stage = container.querySelector('[data-codo="rig"]');
    expect(stage).toBeInTheDocument();
    expect(stage).toHaveAttribute('aria-hidden', 'true');
    expect(stage).toHaveAttribute('data-mood', 'wave');
    expect(stage).not.toHaveAttribute('data-reaction');
    expect(stage).toHaveAttribute('data-interactive', 'true');
    expect(stage).toHaveAttribute('dir', 'ltr');

    expect(container.querySelector('[data-codo-part="body"]')).toBeInTheDocument();
    expect(stage).toHaveAttribute('data-expression', 'happy');
    // Default happy state preserves the exact original codo-body.webp without SVG overlay
    expect(container.querySelector('[data-codo-part="face"]')).not.toBeInTheDocument();
    expect(container.querySelector('[data-codo-part="hand-wave"]')).toBeInTheDocument();
    expect(container.querySelector('[data-codo-part="hand-gesture"]')).toBeInTheDocument();
    expect(container.textContent).toContain('</>');
    expect(container.textContent).toContain('{}');
  });

  it('uses compact avatar mode for xs and sm sizes', () => {
    const { container } = render(<Codo size="sm" mood="think" />);

    const stage = container.querySelector('[data-codo="avatar"]');
    expect(stage).toBeInTheDocument();
    expect(stage).toHaveAttribute('data-mood', 'think');
    expect(container.querySelector('[data-codo-part="face"]')).not.toBeInTheDocument();
    expect(container.querySelector('[data-codo-part="hand-wave"]')).not.toBeInTheDocument();
  });

  it('exposes role=img and aria-label when label is provided', () => {
    render(<Codo size="lg" label="Codo, the AI study assistant" />);

    const img = screen.getByRole('img', { name: 'Codo, the AI study assistant' });
    expect(img).toBeInTheDocument();
    expect(img).not.toHaveAttribute('aria-hidden');
  });

  it('sets data-reaction attribute for expressive hover choreographies', () => {
    const { container } = render(<Codo size="hero" mood="wave" reaction="celebrate" showGlyphs />);

    const stage = container.querySelector('[data-codo="rig"]');
    expect(stage).toHaveAttribute('data-reaction', 'celebrate');
    expect(stage).toHaveAttribute('data-expression', 'celebrate');
    expect(container.querySelector('[data-codo-part="face"]')).toHaveAttribute(
      'data-expression',
      'celebrate',
    );
  });

  it('auto-resolves facial expression from mood and supports explicit expression override', () => {
    const { container, rerender } = render(<Codo size="lg" mood="think" />);
    expect(container.querySelector('[data-codo-part="face"]')).toHaveAttribute(
      'data-expression',
      'think',
    );

    rerender(<Codo size="lg" mood="cheer" />);
    expect(container.querySelector('[data-codo-part="face"]')).toHaveAttribute(
      'data-expression',
      'celebrate',
    );

    rerender(<Codo size="lg" mood="idle" reaction="curious" expression="hop" />);
    expect(container.querySelector('[data-codo-part="face"]')).toHaveAttribute(
      'data-expression',
      'hop',
    );
  });

  it('renders distinct SVG features for all 6 reactive expressions and scopes filter IDs uniquely per instance', () => {
    const expressions = ['greet', 'celebrate', 'curious', 'hop', 'peek', 'think'] as const;
    for (const expr of expressions) {
      const { container, unmount } = render(<Codo size="lg" expression={expr} />);
      const face = container.querySelector('[data-codo-part="face"]');
      expect(face).toHaveAttribute('data-expression', expr);
      expect(face?.querySelectorAll('path, ellipse, circle').length).toBeGreaterThanOrEqual(4);
      if (expr === 'celebrate') {
        expect(face?.querySelectorAll('.codo-face-star').length).toBe(2);
      } else if (expr === 'think') {
        expect(face?.querySelectorAll('.codo-face-scan').length).toBe(2);
        expect(face?.querySelectorAll('.codo-face-think-dot').length).toBe(3);
      } else if (expr === 'peek') {
        expect(face?.querySelectorAll('.codo-face-pupil').length).toBe(2);
      }
      unmount();
    }

    const { container } = render(
      <>
        <Codo size="md" expression="greet" />
        <Codo size="md" expression="celebrate" />
      </>,
    );
    const filters = Array.from(container.querySelectorAll('svg filter'));
    expect(filters).toHaveLength(2);
    expect(filters[0]?.id).toBeTruthy();
    expect(filters[1]?.id).toBeTruthy();
    expect(filters[0]?.id).not.toBe(filters[1]?.id);
  });
});

