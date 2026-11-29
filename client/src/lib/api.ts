import axios from "axios";

export const api = axios.create({
  baseURL: "/api",
  timeout: 10000,
});

export type Health = {
  status: string;
  database: "ok" | "error";
  uptime: number;
  timestamp: string;
};

export const healthApi = {
  get: () => api.get<Health>("/health").then((r) => r.data),
};

// GET /api/outside: the sun right now at home
export type Outside = {
  now: string; // ISO
  sunrise: string; // ISO
  sunset: string; // ISO
  elevation: number; // degrees; negative = below the horizon
  dayProgress: number; // 0 at sunrise, 1 at sunset; outside 0-1 at night
  // The dark-enough decision, made on the server (sun below 6° or heavy clouds)
  verdict: {
    darkEnough: boolean;
    reason: string; // e.g. "Sun is low (below 6°)"
  };
  weather: {
    cloudCover: number; // %
    solarRadiation: number; // W/m²
    fetchedAt: string; // ISO
  } | null; // null until Open-Meteo has answered
};

export const outsideApi = {
  get: () => api.get<Outside>("/outside").then((r) => r.data),
};

// Only the fields that changed, e.g. { on: false } or { brightness: 40 }
export type LightStateChange = {
  on?: boolean;
  brightness?: number; // 1-100
};

// One light as GET /api/lights/list returns it (a row from the lights table).
// on/brightness/kelvin are live from the bridge (on: false, brightness: 0 if it can't be reached).
export type ApiLight = {
  id: number;
  hueId: string;
  name: string;
  description: string | null;
  active: boolean;
  on: boolean;
  brightness: number; // 0-100
  kelvin: number | null; // null when the lamp isn't in white mode or the bridge is unreachable
};

export const lightsApi = {
  // GET /api/lights/list  ->  { results: ApiLight[] }
  list: () => api.get<{ results: ApiLight[] }>("/lights/list").then((r) => r.data.results),

  // PATCH /api/lights/:id/state  (id = database id)
  setState: (id: number, change: LightStateChange) =>
    api.patch(`/lights/${id}/state`, change).then((r) => r.data),
};
