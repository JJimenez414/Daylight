import * as SunCalc from "suncalc";
import { config } from "../config.js";
import { HttpError } from "./http-error.js";

export type SunInfo = {
  now: string; // ISO time the values were calculated for
  sunrise: string; // ISO
  sunset: string; // ISO
  elevation: number; // degrees above the horizon, 1 decimal (negative = below)
  dayProgress: number; // 0 at sunrise, 1 at sunset; <0 before sunrise, >1 after sunset
};

const round1 = (n: number) => Math.round(n * 10) / 10;

export function getSunInfo(now = new Date()): SunInfo {
  const { LATITUDE: lat, LONGITUDE: lon } = config;
  if (lat === undefined || lon === undefined) {
    throw new HttpError(500, "LATITUDE and LONGITUDE are not configured.");
  }

  const { sunrise, sunset } = SunCalc.getTimes(now, lat, lon);
  // Only null near the poles (no sunrise/sunset that day)
  if (!sunrise || !sunset) {
    throw new HttpError(500, "No sunrise or sunset at this location today.");
  }
  const position = SunCalc.getPosition(now, lat, lon);

  // suncalc 2.x returns altitude in degrees (@types/suncalc still says radians, from v1)
  const elevation = round1(position.altitude);
  const dayLength = sunset.getTime() - sunrise.getTime();
  const dayProgress = (now.getTime() - sunrise.getTime()) / dayLength;

  return {
    now: now.toISOString(),
    sunrise: sunrise.toISOString(),
    sunset: sunset.toISOString(),
    elevation,
    dayProgress: Math.round(dayProgress * 1000) / 1000,
  };
}
