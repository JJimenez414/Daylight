import { mockActivity } from "../mock/dashboard";
import { Card } from "./ui/Card";

export function Activity() {
  return (
    <Card>
      <h2 className="border-b border-line pb-6 font-display text-2xl font-semibold">Activity</h2>
      <ul className="divide-y divide-line">
        {mockActivity.map((a) => (
          <li key={a.time + a.text} className="grid gap-1 py-5 last:pb-0 sm:grid-cols-[7.5rem_1fr]">
            <span className="text-ink-soft">{a.time}</span>
            <span>{a.text}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
