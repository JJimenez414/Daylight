import { mockOutside } from "../mock/dashboard";
import { Card } from "./ui/Card";

// Sun path as a quadratic curve from sunrise (left) to sunset (right).
const START = { x: 20, y: 170 };
const CONTROL = { x: 260, y: -50 };
const END = { x: 500, y: 170 };

function pointOnArc(t: number) {
  const x = (1 - t) ** 2 * START.x + 2 * (1 - t) * t * CONTROL.x + t ** 2 * END.x;
  const y = (1 - t) ** 2 * START.y + 2 * (1 - t) * t * CONTROL.y + t ** 2 * END.y;
  return { x, y };
}

function SunArc({ progress }: { progress: number }) {
  const arc = `M ${START.x} ${START.y} Q ${CONTROL.x} ${CONTROL.y} ${END.x} ${END.y}`;
  const sun = pointOnArc(progress);

  return (
    <svg viewBox="0 0 520 190" className="w-full" aria-hidden="true">
      <line x1="10" y1="172" x2="510" y2="172" stroke="var(--color-line)" strokeWidth="2" />
      <path d={arc} fill="none" stroke="var(--color-off)" strokeWidth="2.5" strokeDasharray="5 7" />
      <path
        d={arc}
        fill="none"
        stroke="var(--color-accent)"
        strokeOpacity="0.6"
        strokeWidth="3"
        pathLength={1}
        strokeDasharray={`${progress} 1`}
      />
      <circle cx={sun.x} cy={sun.y} r="18" fill="var(--color-accent-soft)" />
      <circle cx={sun.x} cy={sun.y} r="10" fill="var(--color-accent)" />
    </svg>
  );
}

export function OutsideNow() {
  const o = mockOutside;

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold">Outside now</h2>
        <span className="rounded-full bg-accent-soft px-4 py-1.5 font-medium text-accent-ink">{o.verdict}</span>
      </div>

      <div className="mt-6 grid items-center gap-8 md:grid-cols-[1.3fr_1fr]">
        <div>
          <SunArc progress={o.dayProgress} />
          <div className="mt-4 flex justify-between text-ink-soft">
            <span>Sunrise {o.sunrise}</span>
            <span>Sunset {o.sunset}</span>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-8 gap-y-6">
          {o.stats.map((s) => (
            <div key={s.label}>
              <dt className="text-ink-soft">{s.label}</dt>
              <dd className="mt-1 whitespace-nowrap font-display text-3xl font-bold xl:text-4xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <p className="mt-8 text-ink-soft">{o.footnote}</p>
    </Card>
  );
}
