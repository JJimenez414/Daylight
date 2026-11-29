import { mockRoutines } from "../mock/dashboard";
import { Card } from "./ui/Card";
import { Chip } from "./ui/Chip";
import { Toggle } from "./ui/Toggle";

export function Routines() {
  return (
    <Card>
      <div className="flex items-center justify-between gap-4 border-b border-line pb-6">
        <h2 className="font-display text-2xl font-semibold">Routines</h2>
        <button className="rounded-xl border border-line px-6 py-3 font-medium hover:bg-muted">+ New routine</button>
      </div>

      <ul className="divide-y divide-line">
        {mockRoutines.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-6 py-6 last:pb-0">
            <div className="min-w-0">
              <p>
                <span className="text-xl font-semibold">{r.name}</span>
                <span className="ml-2.5 text-ink-soft">{r.target}</span>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {r.chips.map((c) => (
                  <Chip key={c} variant="outline">
                    {c}
                  </Chip>
                ))}
              </div>
            </div>
            <Toggle checked={r.enabled} label={r.name} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
