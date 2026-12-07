import { describe, expect, it } from "vitest";
import {
  checkConditions,
  insideWindow,
  triggeredBetween,
  triggerTimeOn,
  upcomingToday,
  type ScheduledRoutine,
} from "./schedule.js";

const austin = { lat: 30.48, lon: -97.79 };

const base: ScheduledRoutine = {
  triggerType: "time",
  sunEvent: null,
  offsetMinutes: 0,
  startTime: "07:00",
  endTime: null,
  maxSunElevation: null,
  days: 127,
};

// Local-time helper: d(2026, 12, 7, 7, 0) = Dec 7 2026, 07:00 (a Monday)
const d = (y: number, mo: number, day: number, h = 0, mi = 0, s = 0) =>
  new Date(y, mo - 1, day, h, mi, s);

describe("triggerTimeOn", () => {
  it("time trigger fires at HH:MM that day", () => {
    expect(triggerTimeOn(base, d(2026, 12, 7), austin)).toEqual(d(2026, 12, 7, 7, 0));
  });

  it("sun trigger applies the offset to sunset", () => {
    const atSunset = triggerTimeOn(
      { ...base, triggerType: "sun", sunEvent: "sunset" },
      d(2026, 12, 7),
      austin,
    )!;
    const before = triggerTimeOn(
      { ...base, triggerType: "sun", sunEvent: "sunset", offsetMinutes: -30 },
      d(2026, 12, 7),
      austin,
    )!;
    expect(atSunset.getTime() - before.getTime()).toBe(30 * 60_000);
    // Austin sunset in early December is around 5:30 PM
    expect(atSunset.getHours()).toBe(17);
  });
});

describe("triggeredBetween", () => {
  it("fires once when the trigger time is inside the window", () => {
    expect(
      triggeredBetween(base, d(2026, 12, 7, 6, 59, 40), d(2026, 12, 7, 7, 0, 10), austin),
    ).toEqual(d(2026, 12, 7, 7, 0));
  });

  it("does not fire again in the next window", () => {
    expect(
      triggeredBetween(base, d(2026, 12, 7, 7, 0, 10), d(2026, 12, 7, 7, 0, 40), austin),
    ).toBeNull();
  });

  it("does not fire for a time that already passed before the window", () => {
    expect(
      triggeredBetween(base, d(2026, 12, 7, 9, 0), d(2026, 12, 7, 9, 0, 30), austin),
    ).toBeNull();
  });

  it("catches a trigger right at midnight when the window crosses it", () => {
    const midnight = { ...base, startTime: "00:00" };
    expect(
      triggeredBetween(midnight, d(2026, 12, 7, 23, 59, 50), d(2026, 12, 8, 0, 0, 20), austin),
    ).toEqual(d(2026, 12, 8, 0, 0));
  });
});

describe("insideWindow", () => {
  it("normal window", () => {
    expect(insideWindow(d(2026, 12, 7, 16, 0), "15:30", "23:30")).toBe(true);
    expect(insideWindow(d(2026, 12, 7, 23, 45), "15:30", "23:30")).toBe(false);
  });

  it("window past midnight", () => {
    expect(insideWindow(d(2026, 12, 7, 23, 0), "22:00", "02:00")).toBe(true);
    expect(insideWindow(d(2026, 12, 8, 1, 0), "22:00", "02:00")).toBe(true);
    expect(insideWindow(d(2026, 12, 8, 3, 0), "22:00", "02:00")).toBe(false);
  });

  it("no window means always", () => {
    expect(insideWindow(d(2026, 12, 7, 3, 0), null, null)).toBe(true);
  });
});

describe("checkConditions", () => {
  it("skips days not in the bitmask", () => {
    const weekdays = { ...base, days: 62 }; // Mon-Fri
    expect(checkConditions(weekdays, d(2026, 12, 7, 7, 0), austin).ok).toBe(true); // Monday
    expect(checkConditions(weekdays, d(2026, 12, 6, 7, 0), austin)).toEqual({
      ok: false,
      reason: "not one of its days",
    }); // Sunday
  });

  it("requires the sun to be below the max elevation", () => {
    const lowSun = { ...base, maxSunElevation: 6 };
    expect(checkConditions(lowSun, d(2026, 12, 7, 12, 30), austin).ok).toBe(false); // midday, sun high
    expect(checkConditions(lowSun, d(2026, 12, 7, 21, 0), austin).ok).toBe(true); // night
  });

  it("applies the time window to sun triggers only", () => {
    const sun = {
      ...base,
      triggerType: "sun" as const,
      sunEvent: "sunset" as const,
      startTime: "15:30",
      endTime: "23:30",
    };
    expect(checkConditions(sun, d(2026, 12, 7, 17, 30), austin).ok).toBe(true);
    expect(checkConditions({ ...sun, startTime: "18:00" }, d(2026, 12, 7, 17, 30), austin).ok).toBe(
      false,
    );
  });
});

describe("upcomingToday", () => {
  const named = (name: string, r: Partial<ScheduledRoutine>) => ({ ...base, ...r, name });

  it("lists only routines still to come today, earliest first", () => {
    const routines = [
      named("night", { startTime: "22:00" }),
      named("morning", { startTime: "07:00" }), // already passed
      named("sunset", { triggerType: "sun", sunEvent: "sunset", startTime: null }),
      named("noon", { startTime: "12:30" }),
    ];
    const result = upcomingToday(routines, d(2026, 12, 7, 9, 0), austin);
    expect(result.map((u) => u.routine.name)).toEqual(["noon", "sunset", "night"]);
    expect(result[0].at).toEqual(d(2026, 12, 7, 12, 30));
  });

  it("skips routines that wouldn't run today", () => {
    const routines = [
      named("weekends", { startTime: "20:00", days: 65 }), // Dec 7 is a Monday
      named("sun too high", { startTime: "13:00", maxSunElevation: 6 }),
    ];
    expect(upcomingToday(routines, d(2026, 12, 7, 9, 0), austin)).toEqual([]);
  });

  it("is empty once everything has run", () => {
    expect(upcomingToday([named("morning", {})], d(2026, 12, 7, 23, 0), austin)).toEqual([]);
  });
});
