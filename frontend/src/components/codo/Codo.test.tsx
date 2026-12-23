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
    expect(stage).toHaveAttribute('data-interactive', 'true');
    expect(stage).toHaveAttribute('dir', 'ltr');

    expect(container.querySelector('[data-codo-part="body"]')).toBeInTheDocument();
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
    expect(container.querySelector('[data-codo-part="hand-wave"]')).not.toBeInTheDocument();
  });

  it('exposes role=img and aria-label when label is provided', () => {
    render(<Codo size="lg" label="Codo, the AI study assistant" />);

    const img = screen.getByRole('img', { name: 'Codo, the AI study assistant' });
    expect(img).toBeInTheDocument();
    expect(img).not.toHaveAttribute('aria-hidden');
  });
});

