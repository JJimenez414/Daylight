import { z } from "zod";
import { config } from "../config.js";
import { logger } from "./logger.js";

// Open-Meteo: free weather API, no key needed. Its "current" values update every 15 min,
// so we cache the result for 10 min instead of calling it on every request.
const CACHE_MS = 10 * 60_000;

const openMeteoSchema = z.object({
  current: z.object({
    cloud_cover: z.number(), // %
    shortwave_radiation: z.number(), // W/m²
  }),
});

export type Weather = {
  cloudCover: number; // 0-100 %
  solarRadiation: number; // W/m²
  fetchedAt: string; // ISO, when we got it from Open-Meteo
};

let cached: Weather | null = null;

async function fetchWeather(lat: number, lon: number): Promise<Weather> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=cloud_cover,shortwave_radiation`;

  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) {
    throw new Error(`Open-Meteo responded ${res.status}`);
  }

  const { current } = openMeteoSchema.parse(await res.json());
  return {
    cloudCover: Math.round(current.cloud_cover),
    solarRadiation: Math.round(current.shortwave_radiation),
    fetchedAt: new Date().toISOString(),
  };
}

// Current weather at home, or null if it isn't available.
// If a refresh fails, the last good value is kept rather than showing nothing.
export async function getWeather(): Promise<Weather | null> {
  const { LATITUDE: lat, LONGITUDE: lon } = config;
  if (lat === undefined || lon === undefined) return null;

  const isFresh = cached && Date.now() - new Date(cached.fetchedAt).getTime() < CACHE_MS;
  if (isFresh) return cached;

  try {
    cached = await fetchWeather(lat, lon);
  } catch (err) {
    logger.warn({ err }, "Couldn't fetch weather from Open-Meteo");
  }
  return cached;
}
