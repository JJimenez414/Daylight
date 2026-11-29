import { mockHeader } from "../mock/dashboard";

export function Header() {
  const h = mockHeader;

  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-display text-4xl font-bold">Daylight</h1>
        <p className="mt-2 text-ink-soft">
          {h.location} · {h.time} · Bridge {h.bridge} connected
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <span className="inline-flex items-center gap-2.5 rounded-full border border-line bg-card px-5 py-3 font-medium">
          <span className="h-2.5 w-2.5 rounded-full bg-green-700" />
          {h.activeRoutines} routines active
        </span>
        <button className="rounded-xl bg-night px-6 py-3 font-medium text-white hover:bg-black">
          Pause all for 1 hour
        </button>
      </div>
    </header>
  );
}
