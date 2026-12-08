import { useEffect, useRef, type PointerEvent, type ReactEventHandler } from 'react';

export function useDialogController(
  open: boolean,
  onClose: () => void,
  closeOnBackdropClick = true,
) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [open]);

  const isOutsideDialog = (clientX: number, clientY: number): boolean => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom
    );
  };

  const handleCancel: ReactEventHandler<HTMLDialogElement> = (e) => {
    e.preventDefault();
    if (closeOnBackdropClick) {
      onClose();
    }
  };

  const handleClose = () => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = '';
    }
    if (open) onClose();
  };

  const handlePointerDown = (e: PointerEvent<HTMLDialogElement>) => {
    pressedOutsideRef.current = closeOnBackdropClick && isOutsideDialog(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDialogElement>) => {
    if (
      closeOnBackdropClick &&
      pressedOutsideRef.current &&
      isOutsideDialog(e.clientX, e.clientY)
    ) {
      onClose();
    }
    pressedOutsideRef.current = false;
  };

  return {
    dialogRef,
    dialogEvents: {
      onCancel: handleCancel,
      onClose: handleClose,
      onPointerDown: handlePointerDown,
      onPointerUp: handlePointerUp,
    },
  };
}
