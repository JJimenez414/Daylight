import type { SunInfo } from "./sun.js";
import type { Weather } from "./weather.js";

// The one place that decides "is it dark enough for lights?".
// The dashboard badge uses it now; routines will use it too, so they always agree.

// Below this sun elevation (degrees) it's dark enough
export const DARK_ELEVATION = 6;
// Below this solar radiation (W/m²) it's dark enough even with the sun up (heavy overcast)
export const DARK_RADIATION = 100;

export type Verdict = {
  darkEnough: boolean;
  reason: string; // short, human-readable: why it is or isn't dark enough
};

export function getVerdict(sun: SunInfo, weather: Weather | null): Verdict {
  if (sun.elevation < 0) {
    return { darkEnough: true, reason: "Sun has set" };
  }
  if (sun.elevation < DARK_ELEVATION) {
    return { darkEnough: true, reason: `Sun is low (below ${DARK_ELEVATION}°)` };
  }
  if (weather && weather.solarRadiation < DARK_RADIATION) {
    return { darkEnough: true, reason: `Heavy clouds (under ${DARK_RADIATION} W/m²)` };
  }
  return { darkEnough: false, reason: "Plenty of daylight" };
}
