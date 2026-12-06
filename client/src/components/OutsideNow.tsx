import { useEffect, useState } from "react";
import { outsideApi, type Outside } from "../lib/api";
import { Card } from "./ui/Card";

// Refresh every minute so the sun moves along the arc
const REFRESH_MS = 60_000;

// Sun path as a quadratic curve from sunrise (left) to sunset (right).
const START = { x: 20, y: 170 };
const CONTROL = { x: 260, y: -50 };
const END = { x: 500, y: 170 };

function pointOnArc(t: number) {
  const x = (1 - t) ** 2 * START.x + 2 * (1 - t) * t * CONTROL.x + t ** 2 * END.x;
  const y = (1 - t) ** 2 * START.y + 2 * (1 - t) * t * CONTROL.y + t ** 2 * END.y;
  return { x, y };
}

// progress: 0 = sunrise, 1 = sunset. Outside that range it's night: no sun on the arc.
function SunArc({ progress }: { progress: number }) {
  const arc = `M ${START.x} ${START.y} Q ${CONTROL.x} ${CONTROL.y} ${END.x} ${END.y}`;
  const isDay = progress >= 0 && progress <= 1;
  const travelled = Math.min(Math.max(progress, 0), 1);
  const sun = pointOnArc(travelled);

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
        strokeDasharray={`${travelled} 1`}
      />
      {isDay && (
        <>
          <circle cx={sun.x} cy={sun.y} r="18" fill="var(--color-accent-soft)" />
          <circle cx={sun.x} cy={sun.y} r="10" fill="var(--color-accent)" />
        </>
      )}
    </svg>
  );
}

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export function OutsideNow() {
  const [sun, setSun] = useState<Outside | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        setSun(await outsideApi.get());
        setError(false);
      } catch {
        setError(true);
      }
    }
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer); // stop refreshing when the card goes away
  }, []);

  const verdict = sun
    ? sun.verdict.darkEnough
      ? {
          short: "Dark enough",
          text: "Dark enough · lights allowed",
          style: "bg-accent-soft text-accent-ink",
        }
      : {
          short: "Bright outside",
          text: "Bright outside · lights held off",
          style: "bg-muted text-ink-soft",
        }
    : null;

  // Sun is calculated, weather is from Open-Meteo (null until it answers), indoor light has no sensor yet
  const weather = sun?.weather ?? null;
  const stats = [
    { label: "Sun elevation", value: sun ? `${sun.elevation}°` : "–", unit: "" },
    { label: "Cloud cover", value: weather ? `${weather.cloudCover}%` : "–", unit: "" },
    {
      label: "Solar radiation",
      value: weather ? `${weather.solarRadiation}` : "–",
      unit: weather ? "W/m²" : "",
    },
    { label: "Indoor light", value: "–", unit: "" },
  ];

  // e.g. "updated 6 min ago", measured against the server's clock
  const weatherAge =
    weather && sun
      ? Math.round((new Date(sun.now).getTime() - new Date(weather.fetchedAt).getTime()) / 60_000)
      : null;

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold sm:text-2xl">Outside now</h2>
        {verdict && (
          <span className={`rounded-full px-4 py-1.5 font-medium ${verdict.style}`}>
            <span className="sm:hidden">{verdict.short}</span>
            <span className="hidden sm:inline">{verdict.text}</span>
          </span>
        )}
      </div>

      {error && !sun ? (
        <p className="mt-6 text-ink-soft">Couldn't load the sun position. Is the server running?</p>
      ) : (
        <div className="mt-4 grid items-center gap-5 sm:mt-6 sm:gap-8 md:grid-cols-[1.3fr_1fr]">
          <div>
            <SunArc progress={sun?.dayProgress ?? -1} />
            <div className="mt-4 flex justify-between text-ink-soft">
              <span>Sunrise {sun ? formatTime(sun.sunrise) : "–"}</span>
              <span>Sunset {sun ? formatTime(sun.sunset) : "–"}</span>
            </div>
          </div>

          {/* Phones: grey tiles; wider screens: plain figures */}
          <dl className="grid grid-cols-2 gap-3 sm:gap-x-8 sm:gap-y-6">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-xl bg-muted p-4 sm:rounded-none sm:bg-transparent sm:p-0"
              >
                <dt className="text-sm text-ink-soft sm:text-base">{s.label}</dt>
                <dd className="mt-1 whitespace-nowrap font-display text-2xl font-bold sm:text-3xl xl:text-4xl">
                  {s.value}
                  {s.unit && (
                    <span className="ml-1 text-lg font-semibold text-ink-soft">{s.unit}</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {sun && (
        <p className="mt-5 text-sm text-ink-soft sm:mt-8 sm:text-base">
          {/* Why the badge says what it says, then where the weather came from */}
          {sun.verdict.reason}
          {weatherAge !== null &&
            ` · Weather from Open-Meteo, updated ${weatherAge < 1 ? "just now" : `${weatherAge} min ago`}`}
        </p>
      )}
    </Card>
  );
}
