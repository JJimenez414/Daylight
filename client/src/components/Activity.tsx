import { useEffect, useState } from "react";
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
      {entries && entries.length === 0 && <p className="pt-6 text-ink-soft">No routines have run yet today.</p>}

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
                <span className="text-sm tabular-nums text-ink-soft">{formatTime(a.occurredAt)}</span>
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
