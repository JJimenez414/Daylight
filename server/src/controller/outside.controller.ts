import type { RequestHandler } from "express";
import { getSunInfo } from "../lib/sun.js";
import { getVerdict } from "../lib/verdict.js";
import { getWeather } from "../lib/weather.js";

// GET /api/outside: sun position (calculated) + weather (Open-Meteo) + the dark-enough verdict.
// weather is null if Open-Meteo hasn't answered yet; the sun part and the verdict always work.
export const getOutside: RequestHandler = async (_req, res) => {
  const sun = getSunInfo();
  const weather = await getWeather();
  res.json({ ...sun, weather, verdict: getVerdict(sun, weather) });
};
