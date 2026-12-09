import { CheckCircle2, Circle, Clock, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Chip } from '../../../components/ui';
import type { BadgeLevel, DifficultyLevel, ExerciseStatus, LessonStatus } from '../types';

export function LessonStatusIcon({ status }: { status: LessonStatus }) {
  if (status === 'Completed') {
    return (
      <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--success-ink)]" aria-hidden="true" />
    );
  }
  if (status === 'InProgress') {
    return <Clock className="h-5 w-5 shrink-0 text-[var(--warning-ink)]" aria-hidden="true" />;
  }
  return <Circle className="h-5 w-5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />;
}

export function LessonStatusChip({ status }: { status: LessonStatus }) {
  const { t } = useTranslation('student');
  const variant =
    status === 'Completed' ? 'success' : status === 'InProgress' ? 'warning' : 'neutral';
  return (
    <Chip variant={variant} size="sm">
      {t(`common.status.${status}`)}
    </Chip>
  );
}

export function ExerciseStatusChip({ status }: { status: ExerciseStatus }) {
  const { t } = useTranslation('student');
  const variant = status === 'Solved' ? 'success' : status === 'Attempted' ? 'warning' : 'neutral';
  return (
    <Chip variant={variant} size="sm">
      {t(`common.status.${status}`)}
    </Chip>
  );
}

export function DifficultyChip({ difficulty }: { difficulty: DifficultyLevel }) {
  const { t } = useTranslation('student');
  const variant =
    difficulty === 'Easy' ? 'success' : difficulty === 'Medium' ? 'butter' : 'lavender';
  return (
    <Chip variant={variant} size="sm">
      {t(`common.difficulty.${difficulty}`)}
    </Chip>
  );
}

export function BadgeChip({ level }: { level: BadgeLevel }) {
  const { t } = useTranslation('student');
  const variant =
    level === 'Platinum'
      ? 'lavender'
      : level === 'Gold'
        ? 'butter'
        : level === 'Silver'
          ? 'ice'
          : level === 'Bronze'
            ? 'warning'
            : 'neutral';
  return (
    <Chip variant={variant} size="sm">
      {t(`common.badges.${level}`, level)}
    </Chip>
  );
}

export function LockedChip() {
  const { t } = useTranslation('student');
  return (
    <Chip variant="neutral" size="sm">
      <Lock className="h-3 w-3" aria-hidden="true" />
      <span>{t('common.locked')}</span>
    </Chip>
  );
}
