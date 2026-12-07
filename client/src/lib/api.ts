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

// A saved routine, as GET/POST /api/routines return it (one row of the routines table)
export type ApiRoutine = {
  id: number;
  name: string;
  enabled: boolean;
  lightId: number;
  triggerType: "sun" | "time";
  sunEvent: "sunrise" | "sunset" | null;
  offsetMinutes: number;
  maxSunElevation: number | null;
  startTime: string | null; // "HH:MM"
  endTime: string | null; // "HH:MM"
  days: number; // bitmask
  actionOn: boolean;
  brightness: number | null;
  kelvin: number | null;
  transitionMinutes: number;
  light?: { name: string }; // included by GET /api/routines
};

// What create and edit send: every field except the server-made ones
export type RoutineBody = Omit<ApiRoutine, "id" | "light" | "lightId"> & { lightId: number | null };

// One of today's routines still to run, as GET /api/routines/upcoming returns it
export type UpcomingRoutine = ApiRoutine & { triggerAt: string }; // ISO, when it will trigger today

export const routinesApi = {
  list: () => api.get<{ results: ApiRoutine[] }>("/routines").then((r) => r.data.results),
  upcoming: () =>
    api.get<{ results: UpcomingRoutine[] }>("/routines/upcoming").then((r) => r.data.results),
  get: (id: number) => api.get<ApiRoutine>(`/routines/${id}`).then((r) => r.data),
  create: (routine: RoutineBody) => api.post<ApiRoutine>("/routines", routine).then((r) => r.data),
  update: (id: number, routine: RoutineBody) =>
    api.put<ApiRoutine>(`/routines/${id}`, routine).then((r) => r.data),
  setEnabled: (id: number, enabled: boolean) =>
    api.patch<ApiRoutine>(`/routines/${id}`, { enabled }).then((r) => r.data),
  remove: (id: number) => api.delete(`/routines/${id}`),
};

// One entry from GET /api/activity: what happened when a routine's trigger time came up
export type ApiActivity = {
  id: number;
  occurredAt: string; // ISO
  status: "ran" | "skipped" | "failed";
  detail: string | null; // skip reason or error message
  routineId: number | null; // null once the routine is deleted
  lightId: number | null;
  routineName: string;
  lightName: string;
  actionOn: boolean;
  brightness: number | null;
  kelvin: number | null;
};

export const activityApi = {
  // Last 24 hours, newest first
  list: () => api.get<{ results: ApiActivity[] }>("/activity").then((r) => r.data.results),
};

// Turn a failed request into readable messages.
// Validation errors (400) come back as { error, issues: [{ path, message }] }; others as { error }.
export function errorMessages(err: unknown): string[] {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      { error?: string; issues?: { path: (string | number)[]; message: string }[] } | undefined;
    if (data?.issues?.length) {
      return data.issues.map((i) =>
        i.path.length ? `${i.path.join(".")}: ${i.message}` : i.message,
      );
    }
    if (data?.error) return [data.error];
    if (!err.response) return ["Can't reach the server. Is it running?"];
  }
  return ["Something went wrong. Try again."];
}

export const lightsApi = {
  // GET /api/lights/list  ->  { results: ApiLight[] }
  list: () => api.get<{ results: ApiLight[] }>("/lights/list").then((r) => r.data.results),

  // PATCH /api/lights/:id/state  (id = database id)
  setState: (id: number, change: LightStateChange) =>
    api.patch(`/lights/${id}/state`, change).then((r) => r.data),
};
