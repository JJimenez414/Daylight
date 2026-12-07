import { useEffect, useRef, useState } from "react";
import { activityApi, type ApiActivity } from "../lib/api";
import { Card } from "./ui/Card";

// Refresh every minute so new routine runs show up without a reload
const REFRESH_MS = 60_000;

// "Turned on · 40% · 2700K" / "Turned off"
function describeAction(a: ApiActivity) {
  if (!a.actionOn) return "Turned off";
  const parts = ["Turned on"];
  if (a.brightness !== null) parts.push(`${a.brightness}%`);
  if (a.kelvin !== null) parts.push(`${a.kelvin}K`);
  return parts.join(" · ");
}

const STATUS_LABEL: Record<ApiActivity["status"], string> = {
  ran: "Ran",
  skipped: "Skipped",
  failed: "Failed",
};

const STATUS_STYLE: Record<ApiActivity["status"], string> = {
  ran: "bg-accent-soft text-accent-ink",
  skipped: "bg-muted text-ink-soft",
  failed: "border border-accent text-accent-ink",
};

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

// The list itself, shared by the desktop card and the phone sheet
function ActivityList() {
  return <p className="text-ink-soft">–</p>;
}

export function Activity() {
  const [entries, setEntries] = useState<ApiActivity[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const load = () =>
      activityApi
        .list()
        .then((list) => {
          setEntries(list);
          setLoadError(false);
        })
        .catch(() => setLoadError(true));
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <Card>
      <div className="flex items-baseline justify-between gap-4 border-b border-line pb-6">
        <h2 className="font-display text-2xl font-semibold">Activity</h2>
        <span className="text-sm text-ink-soft">Last 24 hours</span>
      </div>

      {loadError && entries === null && (
        <p className="pt-6 text-ink-soft">Couldn't load activity. Is the server running?</p>
      )}
      {!loadError && entries === null && <p className="pt-6 text-ink-soft">–</p>}
      {entries && entries.length === 0 && (
        <p className="pt-6 text-ink-soft">No routines have run yet today.</p>
      )}

      {entries && entries.length > 0 && (
        <ul className="divide-y divide-line">
          {entries.map((a) => (
            <li key={a.id} className="flex items-start justify-between gap-6 py-5 last:pb-0">
              <div className={`min-w-0 ${a.status === "skipped" ? "opacity-70" : ""}`}>
                <p>
                  <span className="font-semibold">{a.routineName}</span>
                  <span className="text-ink-soft"> · {a.lightName}</span>
                </p>
                <p className="mt-1 text-sm text-ink-soft">
                  {a.status === "ran" ? describeAction(a) : (a.detail ?? describeAction(a))}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <span className="text-sm tabular-nums text-ink-soft">
                  {formatTime(a.occurredAt)}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs ${STATUS_STYLE[a.status]}`}>
                  {STATUS_LABEL[a.status]}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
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
