import * as SunCalc from "suncalc";

// The parts of a routine the timing rules need (a subset of the routines table)
export type ScheduledRoutine = {
  triggerType: "sun" | "time";
  sunEvent: "sunrise" | "sunset" | null;
  offsetMinutes: number;
  startTime: string | null; // "HH:MM"
  endTime: string | null; // "HH:MM"
  maxSunElevation: number | null;
  days: number; // bitmask, Sun=1 Mon=2 ... Sat=64
};

export type Location = { lat: number; lon: number };

// All times are in the server's local time zone (set TZ=America/Chicago if the machine uses another one).

// "HH:MM" on the given day, as a Date
function atTime(day: Date, hhmm: string): Date {
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m, 0, 0);
}

// When the routine triggers on the given calendar day, or null if it can't
// (no time set, or no sunrise/sunset that day).
export function triggerTimeOn(routine: ScheduledRoutine, day: Date, loc: Location): Date | null {
  if (routine.triggerType === "time") {
    return routine.startTime ? atTime(day, routine.startTime) : null;
  }

  // Sun trigger: today's sunrise/sunset, shifted by the offset. getTimes wants a time near midday.
  const noon = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 12);
  const times = SunCalc.getTimes(noon, loc.lat, loc.lon);
  const event = routine.sunEvent === "sunrise" ? times.sunrise : times.sunset;
  if (!event) return null;
  return new Date(event.getTime() + routine.offsetMinutes * 60_000);
}

// Did the routine's trigger time fall in the window (after `from`, up to and including `to`)?
// The loop calls this with the previous tick and now, so each trigger is seen exactly once.
export function triggeredBetween(
  routine: ScheduledRoutine,
  from: Date,
  to: Date,
  loc: Location,
): Date | null {
  // Check the calendar days of both ends, so a window crossing midnight isn't missed
  const days = [from, to].map((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()));
  if (days[0].getTime() === days[1].getTime()) days.pop();

  for (const day of days) {
    const t = triggerTimeOn(routine, day, loc);
    if (t && t > from && t <= to) return t;
  }
  return null;
}

// Minutes since midnight, for comparing times of day
const minutesOf = (d: Date) => d.getHours() * 60 + d.getMinutes();
const minutesOfText = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

// Is `at` inside the start-end window? Handles windows past midnight (e.g. 22:00-02:00).
// A missing end means "no end"; a missing start means "no start".
export function insideWindow(at: Date, start: string | null, end: string | null): boolean {
  if (!start && !end) return true;
  const now = minutesOf(at);
  const s = start ? minutesOfText(start) : 0;
  const e = end ? minutesOfText(end) : 24 * 60;
  return s <= e ? now >= s && now < e : now >= s || now < e; // second case wraps past midnight
}

export type ConditionResult = { ok: true } | { ok: false; reason: string };

// The routine's optional conditions, checked at the moment it triggers
export function checkConditions(
  routine: ScheduledRoutine,
  at: Date,
  loc: Location,
): ConditionResult {
  const dayBit = 1 << at.getDay(); // getDay: Sun=0 ... Sat=6
  if ((routine.days & dayBit) === 0) {
    return { ok: false, reason: "not one of its days" };
  }

  // For sun triggers the start/end times are a window; for time triggers startTime is the trigger itself
  if (routine.triggerType === "sun" && !insideWindow(at, routine.startTime, routine.endTime)) {
    return { ok: false, reason: "outside its time window" };
  }

  if (routine.maxSunElevation !== null) {
    const elevation = SunCalc.getPosition(at, loc.lat, loc.lon).altitude; // degrees in suncalc 2.x
    if (elevation >= routine.maxSunElevation) {
      return {
        ok: false,
        reason: `sun at ${elevation.toFixed(1)}°, not below ${routine.maxSunElevation}°`,
      };
    }
  }

  return { ok: true };
}

// The routines still to run today (after `now`, before midnight), earliest first.
// Uses the same rules as the scheduler loop, so a routine that would be skipped
// (wrong day, outside its window, sun too high) isn't listed.
export function upcomingToday<R extends ScheduledRoutine>(
  routines: R[],
  now: Date,
  loc: Location,
): { routine: R; at: Date }[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const upcoming: { routine: R; at: Date }[] = [];

  for (const routine of routines) {
    const at = triggerTimeOn(routine, today, loc);
    // A sun offset can push the trigger to another calendar day: that's not "today"
    if (!at || at <= now || at.getDate() !== today.getDate()) continue;
    if (!checkConditions(routine, at, loc).ok) continue;
    upcoming.push({ routine, at });
  }

  return upcoming.sort((a, b) => a.at.getTime() - b.at.getTime());
}
