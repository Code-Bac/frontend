import { AlertTriangle, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';
import { Card } from './Card';
import { cn } from '../../lib/utils/cn';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({ title, message, onRetry, className }: ErrorStateProps) {
  const { t } = useTranslation('common');

  return (
    <Card
      variant="default"
      padding="lg"
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center text-center gap-3 border-[var(--danger-border)]',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--danger-surface)] text-[var(--danger-ink)]"
      >
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-base sm:text-lg font-extrabold text-[var(--text)]">
        {title ?? t('somethingWentWrong')}
      </h3>
      {message && (
        <p className="max-w-md text-sm text-[var(--text-secondary)] leading-relaxed">{message}</p>
      )}
      {onRetry && (
        <Button
          variant="primary"
          size="sm"
          onClick={onRetry}
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          className="mt-1"
        >
          {t('retry')}
        </Button>
      )}
    </Card>
  );
}
