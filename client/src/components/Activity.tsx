import { useEffect, useRef, useState } from "react";
import { Card } from "./ui/Card";

// The list itself, shared by the desktop card and the phone sheet
function ActivityList() {
  return <p className="text-ink-soft">–</p>;
}

// Wider screens: a regular card at the bottom of the dashboard
export function Activity() {
  return (
    <Card className="hidden sm:block">
      <h2 className="border-b border-line pb-6 font-display text-2xl font-semibold">Activity</h2>
      <div className="pt-6">
        <ActivityList />
      </div>
    </Card>
  );
}

// Phones: a floating "Activity" button that slides a sheet up over the bottom half
export function ActivitySheet() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);

  // <dialog> is opened and closed with methods, not a prop
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <div className="sm:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 left-1/2 z-10 -translate-x-1/2 rounded-full bg-night px-6 py-3 font-medium text-white shadow-lg"
      >
        Activity
      </button>

      <dialog
        ref={ref}
        aria-labelledby="activity-sheet-title"
        onClose={() => setOpen(false)} // Esc, or the dialog closing for any other reason
        // A tap on the dimmed area above the sheet closes it
        onClick={(e) => {
          if (e.target === ref.current) setOpen(false);
        }}
        className="sheet"
      >
        <div className="px-5 pt-3 pb-8">
          <div className="mx-auto h-1.5 w-10 rounded-full bg-off" aria-hidden="true" />
          <div className="mt-4 flex items-center justify-between">
            <h2 id="activity-sheet-title" className="font-display text-xl font-semibold">
              Activity
            </h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-1.5 font-medium text-ink-soft hover:bg-muted"
            >
              Close
            </button>
          </div>
          <div className="mt-4 border-t border-line pt-4">
            <ActivityList />
          </div>
        </div>
      </dialog>
    </div>
  );
}
