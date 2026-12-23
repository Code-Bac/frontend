import { useId, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils/cn';
import { useDialogController } from './useDialogController';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerVisual?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'lg';
  mobileFullScreen?: boolean;
  className?: string;
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  headerVisual,
  children,
  footer,
  size = 'md',
  mobileFullScreen = false,
  className,
}: DrawerProps) {
  const { t } = useTranslation('common');
  const titleId = useId();
  const { dialogRef, dialogEvents } = useDialogController(open, onClose, true);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...dialogEvents}
      className={cn(
        'ms-auto me-0 my-0 max-h-none border-s border-[var(--border)] bg-[var(--surface)] p-0 text-[var(--text)] shadow-bezel',
        'open:flex open:flex-col',
        mobileFullScreen
          ? 'h-dvh w-full max-w-none sm:h-[calc(100dvh-1.5rem)] sm:my-3 sm:me-3 sm:rounded-[28px] sm:border'
          : 'h-[92dvh] mt-auto w-full rounded-t-[28px] sm:mt-0 sm:h-dvh sm:rounded-none sm:rounded-s-[28px]',
        size === 'lg' ? 'sm:max-w-xl' : 'sm:max-w-md',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          {headerVisual && <div className="shrink-0">{headerVisual}</div>}
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-extrabold text-[var(--text)] truncate">
              {title}
            </h2>
            {subtitle && <p className="text-xs text-[var(--text-muted)] mt-0.5">{subtitle}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('close')}
          autoFocus
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--text)] hover:bg-[var(--ice-halo-surface)] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">{children}</div>

      {footer && (
        <div className="border-t border-[var(--border-subtle)] px-5 py-4 sm:px-6 flex items-center justify-end gap-3">
          {footer}
        </div>
      )}
    </dialog>
  );
}
