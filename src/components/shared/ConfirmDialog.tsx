import { type FC, useLayoutEffect, useId, useRef } from "react";

interface ConfirmDialogProps {
  readonly title: string;
  readonly message: string;
  readonly confirmLabel: string;
  readonly cancelLabel: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

/** Open for as long as it's rendered. The browser keeps focus inside it. */
export const ConfirmDialog: FC<ConfirmDialogProps> = ({
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}) => {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();

    return () => {
      // Before it leaves the page, because closing gives focus back.
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-message`}
      className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-key bg-sheet p-6 text-ink border border-rule backdrop:scrim"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id={`${id}-title`} className="text-lg font-semibold text-balance">
        {title}
      </h2>
      <p id={`${id}-message`} className="mt-2 text-pretty text-soft">
        {message}
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          className="min-h-11 rounded-control border border-rule px-2 font-medium hover:bg-ground"
          onClick={onCancel}
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          className="min-h-11 rounded-control bg-ink px-2 font-medium text-sheet hover:opacity-90"
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
};
