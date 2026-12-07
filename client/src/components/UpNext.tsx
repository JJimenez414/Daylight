import { useEffect, useState } from "react";
import { routinesApi, type UpcomingRoutine } from "../lib/api";

// Refresh every minute so routines drop off the list once they've run
const REFRESH_MS = 60_000;

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

// What the routine does to its light, e.g. "On · 70% · 2700K" or "Off"
function describeAction(r: UpcomingRoutine) {
  if (!r.actionOn) return "Off";
  return ["On", r.brightness !== null && `${r.brightness}%`, r.kelvin !== null && `${r.kelvin}K`]
    .filter(Boolean)
    .join(" · ");
}

// Today's routines that haven't run yet, earliest (AM) to latest (PM)
export function UpNext() {
  const [routines, setRoutines] = useState<UpcomingRoutine[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        setRoutines(await routinesApi.upcoming());
        setError(false);
      } catch {
        setError(true);
      }
    }
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="flex flex-col rounded-2xl bg-night p-6 text-white sm:p-8">
      <h2 className="font-display text-2xl font-semibold">Up next</h2>

      {error && (
        <p className="mt-5 text-white/70">Couldn't load today's routines. Is the server running?</p>
      )}
      {!error && routines === null && <p className="mt-5 text-white/70">–</p>}
      {!error && routines?.length === 0 && (
        <p className="mt-5 text-white/70">No Routines are Left to run</p>
      )}

      {!error && routines && routines.length > 0 && (
        <ol className="mt-3 divide-y divide-night-line">
          {routines.map((r) => (
            <li key={r.id} className="flex items-baseline gap-4 py-4 last:pb-0">
              <time
                dateTime={r.triggerAt}
                className="w-24 shrink-0 font-display text-xl font-semibold"
              >
                {formatTime(r.triggerAt)}
              </time>
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold">{r.name}</p>
                <p className="text-white/70">
                  {r.light?.name} · {describeAction(r)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
