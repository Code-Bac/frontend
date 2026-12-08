import { useId, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils/cn';
import { Button } from './Button';
import { useDialogController } from './useDialogController';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  badge?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  closeOnBackdropClick?: boolean;
  hideCloseButton?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

export function Modal({
  open,
  onClose,
  title,
  badge,
  children,
  footer,
  size = 'md',
  closeOnBackdropClick = true,
  hideCloseButton = false,
  className,
}: ModalProps) {
  const { t } = useTranslation('common');
  const titleId = useId();
  const { dialogRef, dialogEvents } = useDialogController(open, onClose, closeOnBackdropClick);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...dialogEvents}
      className={cn(
        'm-auto w-[calc(100%-2rem)] rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-0 text-[var(--text)] shadow-bezel',
        'open:animate-pop',
        SIZE_CLASSES[size],
        className,
      )}
    >
      <div className="p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            {badge}
            <h2 id={titleId} className="text-xl font-extrabold text-[var(--text)] leading-snug">
              {title}
            </h2>
          </div>

          {!hideCloseButton && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t('close')}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--text)] hover:bg-[var(--ice-halo-surface)] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="text-sm text-[var(--text-secondary)] leading-relaxed">{children}</div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">{footer}</div>
        )}
      </div>
    </dialog>
  );
}

export interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  loading?: boolean;
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone = 'danger',
  loading = false,
}: ConfirmModalProps) {
  const { t } = useTranslation('common');

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      closeOnBackdropClick={!loading}
      footer={
        <>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            size="sm"
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel ?? (tone === 'danger' ? t('delete') : t('confirm'))}
          </Button>
          <Button variant="ghost" size="sm" autoFocus disabled={loading} onClick={onClose}>
            {cancelLabel ?? t('cancel')}
          </Button>
        </>
      }
    >
      <p>{description}</p>
    </Modal>
  );
}
