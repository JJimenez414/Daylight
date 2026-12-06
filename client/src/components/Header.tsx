import { useEffect, useState } from "react";

const formatNow = (d: Date) =>
  d.toLocaleString([], { weekday: "long", hour: "numeric", minute: "2-digit" });
const formatTime = (d: Date) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export function Header() {
  // The current time is real data (from the browser); the rest isn't wired up yet
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="flex items-start justify-between gap-4 sm:flex-wrap">
      <div className="min-w-0">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Daylight</h1>
        {/* Phones: short line; wider screens: the full line */}
        <p className="mt-1 text-ink-soft sm:hidden">– · {formatTime(now)}</p>
        <p className="mt-2 hidden text-ink-soft sm:block">– · {formatNow(now)} · Bridge –</p>
      </div>

      {/* Phones: one round pause button */}
      <button
        type="button"
        aria-label="Pause all for 1 hour"
        className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line bg-card hover:bg-muted sm:hidden"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <rect x="7" y="5" width="3" height="14" rx="1" fill="currentColor" />
          <rect x="14" y="5" width="3" height="14" rx="1" fill="currentColor" />
        </svg>
      </button>

      <div className="hidden flex-wrap gap-3 sm:flex">
        <span className="inline-flex items-center gap-2.5 rounded-full border border-line bg-card px-5 py-3 font-medium">
          <span className="h-2.5 w-2.5 rounded-full bg-off" />– routines active
        </span>
        <button className="rounded-xl bg-night px-6 py-3 font-medium text-white hover:bg-black">
          Pause all for 1 hour
        </button>
      </div>
    </header>
  );
}
