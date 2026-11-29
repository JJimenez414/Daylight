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

// Only the fields that changed, e.g. { on: false } or { brightness: 40 }
export type LightStateChange = {
  on?: boolean;
  brightness?: number; // 1-100
};

export const lightsApi = {
  // PATCH /api/lights/:id/state  (id = database id)
  setState: (id: number, change: LightStateChange) =>
    api.patch(`/lights/${id}/state`, change).then((r) => r.data),
};
