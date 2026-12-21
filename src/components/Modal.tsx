import { useEffect, useRef, type ReactNode } from 'react';

type ModalProps = {
  open: boolean;
  /** Called when the dialog closes itself: Escape, or a click on the backdrop. */
  onClose: () => void;
  /** id of the element that names the dialog (its title). */
  labelledBy: string;
  /** Close when the dimmed area around the dialog is clicked. */
  closeOnBackdrop?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * A native modal <dialog>. The browser handles the focus trap, Escape, inert background
 * and returning focus to the opener; this keeps it in step with `open`.
 */
export function Modal({
  open,
  onClose,
  labelledBy,
  closeOnBackdrop,
  className,
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // Start screen readers at the title rather than the first button
      dialog.querySelector<HTMLElement>(`#${labelledBy}`)?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, labelledBy]);

  return (
    <dialog
      ref={ref}
      className={['modal', className].filter(Boolean).join(' ')}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(event) => {
        // The dialog fills the viewport; a click on it directly (not its content) is the backdrop
        if (closeOnBackdrop && event.target === event.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
