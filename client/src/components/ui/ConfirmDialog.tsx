import { useEffect, useRef, type ReactNode } from "react";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  children: ReactNode; // the explanation, e.g. "This can't be undone."
  confirmLabel: string;
  busy?: boolean; // while the action runs: buttons disabled
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

// A modal "are you sure?" box, built on the browser's <dialog>:
// it traps focus, closes with Esc, and dims the page behind it.
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  busy,
  error,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  // <dialog> is opened and closed with methods, not a prop
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault(); // Esc: let the parent decide (it closes via `open`)
        if (!busy) onCancel();
      }}
      // Clicking the dimmed area outside the box cancels too
      onClick={(e) => {
        if (e.target === ref.current && !busy) onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-card p-0 text-ink backdrop:bg-black/40"
    >
      <div className="p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        <div className="mt-2 text-ink-soft">{children}</div>
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            autoFocus
            className="rounded-xl border border-line px-5 py-2.5 font-medium hover:bg-muted disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="rounded-xl bg-red-700 px-5 py-2.5 font-medium text-white hover:bg-red-800 disabled:opacity-60"
          >
            {busy ? "Deleting…" : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
