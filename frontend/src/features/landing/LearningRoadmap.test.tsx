import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nextProvider } from 'react-i18next';
import i18n from '../../i18n';
import { LearningRoadmap } from './LearningRoadmap';

describe('LearningRoadmap', () => {
  afterEach(async () => {
    if (i18n.language !== 'en') {
      await i18n.changeLanguage('en');
    }
  });

  it('renders the 4 milestones in English and opens modal preview when clicked', async () => {
    const user = userEvent.setup();
    const onOpenModal = vi.fn();

    render(
      <I18nextProvider i18n={i18n}>
        <LearningRoadmap onOpenModal={onOpenModal} />
      </I18nextProvider>,
    );

    expect(screen.getByText('Learning Roadmap')).toBeInTheDocument();
    expect(screen.getByText('Your Path to Baccalaureate CS')).toBeInTheDocument();
    expect(screen.getAllByText('Python Foundations & Loops').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Timed Baccalaureate Mocks').length).toBeGreaterThan(0);

    const previewButtons = screen.getAllByRole('button', { name: /preview/i });
    await user.click(previewButtons[0]!);
    expect(onOpenModal).toHaveBeenCalledTimes(1);
    expect(onOpenModal.mock.calls[0]?.[0]).toBe('Python Foundations & Loops');
  });

  it('renders localized Arabic roadmap headings cleanly', async () => {
    await i18n.changeLanguage('ar');
    render(
      <I18nextProvider i18n={i18n}>
        <LearningRoadmap onOpenModal={vi.fn()} />
      </I18nextProvider>,
    );

    expect(screen.getByText('خريطة التعلم')).toBeInTheDocument();
    expect(screen.getByText('رحلتك في برمجة البكالوريا')).toBeInTheDocument();
    expect(screen.getAllByText('أساسيات بايثون والحلقات').length).toBeGreaterThan(0);
  });
});
