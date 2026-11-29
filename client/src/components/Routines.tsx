import { Card } from "./ui/Card";

export function Routines() {
  return (
    <Card>
      <div className="flex items-center justify-between gap-4 border-b border-line pb-6">
        <h2 className="font-display text-2xl font-semibold">Routines</h2>
        <button className="rounded-xl border border-line px-6 py-3 font-medium hover:bg-muted">+ New routine</button>
      </div>

      <p className="pt-6 text-ink-soft">–</p>
    </Card>
  );
}
