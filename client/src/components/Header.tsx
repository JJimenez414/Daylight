import { useEffect, useState } from "react";

const formatNow = (d: Date) =>
  d.toLocaleString([], { weekday: "long", hour: "numeric", minute: "2-digit" });

export function Header() {
  // The current time is real data (from the browser); the rest isn't wired up yet
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-display text-4xl font-bold">Daylight</h1>
        <p className="mt-2 text-ink-soft">
          – · {formatNow(now)} · Bridge –
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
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
