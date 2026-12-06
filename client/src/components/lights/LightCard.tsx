import { Chip } from "../ui/Chip";
import { Toggle } from "../ui/Toggle";
import type { LightView } from "./types";

type LightCardProps = {
  light: LightView;
  error?: string;
  onToggle: (on: boolean) => void;
  onBrightnessChange: (brightness: number) => void;
};

function kelvinLabel(kelvin: number) {
  if (kelvin <= 3000) return `${kelvin}K warm white`;
  if (kelvin <= 4500) return `${kelvin}K neutral white`;
  return `${kelvin}K cool white`;
}

export function LightCard({ light, error, onToggle, onBrightnessChange }: LightCardProps) {
  // When the light is off the bar shows empty, like the design
  const fill = light.on ? light.brightness : 0;

  return (
    <article className="rounded-2xl border border-line bg-card p-5 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold sm:text-xl">{light.name}</h3>
          <p className="mt-1 text-ink-soft">{light.status || (light.on ? "On" : "Off")}</p>
        </div>
        <Toggle checked={light.on} label={light.name} onChange={onToggle} />
      </div>

      <div className="mt-6 hidden items-center justify-between text-ink-soft sm:flex">
        <span>Brightness</span>
        <span>{light.on ? `${light.brightness}%` : "Off"}</span>
      </div>
      <div className="mt-5 flex items-center gap-4 sm:mt-3 sm:block">
        <input
          type="range"
          min={1}
          max={100}
          value={Math.max(light.brightness, 1)}
          aria-label={`${light.name} brightness`}
          onChange={(e) => onBrightnessChange(Number(e.target.value))}
          className="brightness-slider w-full min-w-0 flex-1"
          style={{ "--fill": `${fill}%` } as React.CSSProperties}
        />
        {/* Phones: brightness and color temperature beside the slider */}
        <span className="shrink-0 whitespace-nowrap text-ink-soft sm:hidden">
          {light.on ? `${light.brightness}%` : "Off"} · {light.kelvin}K
        </span>
      </div>

      <div className="mt-5 hidden flex-wrap gap-2.5 sm:flex">
        <Chip>{kelvinLabel(light.kelvin)}</Chip>
        <Chip>Effect: {light.effect}</Chip>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
        </p>
      )}
    </article>
  );
}
