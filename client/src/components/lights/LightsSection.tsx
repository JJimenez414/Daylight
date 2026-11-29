import { useRef, useState } from "react";
import { lightsApi, type LightStateChange } from "../../lib/api";
import { LightCard } from "./LightCard";
import type { LightView } from "./types";

type LightsSectionProps = {
  room: string;
  lights: LightView[];
};

// Wait this long after the slider stops moving before calling the API,
// so dragging sends one request instead of dozens.
const BRIGHTNESS_DELAY_MS = 300;

export function LightsSection({ room, lights: initialLights }: LightsSectionProps) {
  const [lights, setLights] = useState(initialLights);
  const [errors, setErrors] = useState<Record<number, string>>({});

  // Per light: the pending slider timer, and the state before the drag started (to undo on failure)
  const timers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  const beforeDrag = useRef<Record<number, LightView>>({});

  function updateLight(id: number, change: Partial<LightView>) {
    setLights((current) => current.map((l) => (l.id === id ? { ...l, ...change } : l)));
  }

  // Send the change; if it fails, put the card back how it was and show the error
  async function send(id: number, change: LightStateChange, previous: LightView) {
    setErrors((e) => ({ ...e, [id]: "" }));
    try {
      await lightsApi.setState(id, change);
    } catch {
      updateLight(id, previous);
      setErrors((e) => ({ ...e, [id]: "Couldn't update the light. Try again." }));
    }
  }

  function handleToggle(light: LightView, on: boolean) {
    updateLight(light.id, { on }); // show it right away
    send(light.id, { on }, light);
  }

  function handleBrightness(light: LightView, brightness: number) {
    // Remember the state from before this drag, then show the new value right away.
    // Moving the slider on a light that's off turns it on.
    beforeDrag.current[light.id] ??= light;
    updateLight(light.id, { brightness, on: true });

    clearTimeout(timers.current[light.id]);
    timers.current[light.id] = setTimeout(() => {
      const previous = beforeDrag.current[light.id];
      delete beforeDrag.current[light.id];
      send(light.id, { on: true, brightness }, previous);
    }, BRIGHTNESS_DELAY_MS);
  }

  return (
    <section>
      <h2 className="mb-4 font-display text-2xl font-semibold">Lights · {room}</h2>
      <div className="grid gap-6 md:grid-cols-2">
        {lights.map((light) => (
          <LightCard
            key={light.id}
            light={light}
            error={errors[light.id]}
            onToggle={(on) => handleToggle(light, on)}
            onBrightnessChange={(b) => handleBrightness(light, b)}
          />
        ))}
      </div>
    </section>
  );
}
