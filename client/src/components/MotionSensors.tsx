import { mockSensors } from "../mock/dashboard";
import { Card } from "./ui/Card";

export function MotionSensors() {
  return (
    <Card>
      <h2 className="font-display text-2xl font-semibold">Motion sensors</h2>

      <ul className="mt-6 space-y-5">
        {mockSensors.map((s) => (
          <li key={s.id} className={`rounded-xl p-5 ${s.active ? "bg-accent-soft" : "bg-muted"}`}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-xl font-semibold">{s.name}</span>
              <span className={s.active ? "font-medium text-accent-ink" : "text-ink-soft"}>{s.status}</span>
            </div>
            <p className="mt-2 text-ink-soft">{s.detail}</p>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-ink-soft">Live from the bridge event stream</p>
    </Card>
  );
}
