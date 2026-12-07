import { useEffect, useRef, useState } from "react";
import { lightsApi, type ApiLight, type LightStateChange } from "../../lib/api";
import { LightCard } from "./LightCard";
import type { LightView } from "./types";

type LightsSectionProps = {
  room: string;
};

// Wait this long after the slider stops moving before calling the API,
// so dragging sends one request instead of dozens.
const BRIGHTNESS_DELAY_MS = 300;

// How often to re-read the lights, so changes from routines or the Hue app show up
const REFRESH_MS = 10_000;

// Turn an API light into what a card needs. Until the server sends live
// bridge state, on/brightness/kelvin fall back to defaults.
function toLightView(light: ApiLight): LightView {
  const on = light.on ?? false;
  return {
    id: light.id,
    name: light.name,
    // Empty status = the card shows "On"/"Off" from the live toggle
    status: light.active ? (light.description ?? "") : "Inactive · the app leaves it alone",
    on,
    brightness: light.brightness ?? 0,
    kelvin: light.kelvin ?? 2700,
    effect: "none",
  };
}

export function LightsSection({ room }: LightsSectionProps) {
  const [lights, setLights] = useState<LightView[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [errors, setErrors] = useState<Record<number, string>>({});

  // Per light: the pending slider timer, and the state before the drag started (to undo on failure)
  const timers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  const beforeDrag = useRef<Record<number, LightView>>({});

  // Lights with a change in progress (dragging, or a request still being sent), counted per light
  // so two quick changes don't clear each other. Refreshes leave these cards alone.
  const busy = useRef(new Map<number, number>());
  const markBusy = (id: number) => busy.current.set(id, (busy.current.get(id) ?? 0) + 1);
  const unmarkBusy = (id: number) => {
    const left = (busy.current.get(id) ?? 1) - 1;
    if (left > 0) busy.current.set(id, left);
    else busy.current.delete(id);
  };

  async function loadLights() {
    setLoading(true);
    setLoadError(false);
    try {
      const results = await lightsApi.list();
      setLights(results.map(toLightView));
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }

  // Quiet refresh: no loading placeholders, no error box; keeps the last known state if it fails
  async function refreshLights() {
    if (document.hidden) return; // tab in the background: don't bother
    try {
      const results = await lightsApi.list();
      setLights((current) =>
        results.map((r) => {
          const fresh = toLightView(r);
          // Keep what's on screen for a light the user is changing right now
          return busy.current.has(fresh.id)
            ? (current.find((l) => l.id === fresh.id) ?? fresh)
            : fresh;
        }),
      );
    } catch {
      // The next refresh will try again
    }
  }

  // Load when the section first appears, then refresh every REFRESH_MS
  useEffect(() => {
    loadLights();
    const timer = setInterval(refreshLights, REFRESH_MS);
    return () => clearInterval(timer); // stop when leaving the dashboard
  }, []);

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
    } finally {
      unmarkBusy(id); // refreshes may update this card again
    }
  }

  function handleToggle(light: LightView, on: boolean) {
    markBusy(light.id);
    updateLight(light.id, { on }); // show it right away
    send(light.id, { on }, light);
  }

  function handleBrightness(light: LightView, brightness: number) {
    // Remember the state from before this drag, then show the new value right away.
    // Moving the slider on a light that's off turns it on.
    if (!beforeDrag.current[light.id]) {
      markBusy(light.id); // once per drag; cleared when its request finishes
      beforeDrag.current[light.id] = light;
    }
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
      <h2 className="mb-3 font-display text-xl font-semibold sm:mb-4 sm:text-2xl">
        Lights · {room}
      </h2>

      {loading && (
        <div className="grid gap-6 md:grid-cols-2" aria-busy="true">
          {[1, 2].map((n) => (
            <div key={n} className="h-60 animate-pulse rounded-2xl border border-line bg-card" />
          ))}
        </div>
      )}

      {!loading && loadError && (
        <div className="rounded-2xl border border-line bg-card p-6 sm:p-8">
          <p className="text-ink-soft">Couldn't load your lights. Is the server running?</p>
          <button
            onClick={loadLights}
            className="mt-4 rounded-xl border border-line px-5 py-2.5 font-medium hover:bg-muted"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !loadError && lights.length === 0 && (
        <div className="rounded-2xl border border-line bg-card p-6 text-ink-soft sm:p-8">
          No lights yet. Run a sync to import them from the Hue bridge.
        </div>
      )}

      {!loading && !loadError && lights.length > 0 && (
        <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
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
      )}
    </section>
  );
}
