import { config } from "../config.js";
import { prisma } from "../db/prisma.js";
import { setBridgeLightState, type LightStateChange } from "../lib/hue.js";
import { logger } from "../lib/logger.js";
import { pruneActivity, recordActivity } from "../services/activity.service.js";
import { checkConditions, triggeredBetween, type Location } from "./schedule.js";

// How often the loop wakes up. Each tick handles every trigger time since the previous tick,
// so routines fire within 30s of their time and never twice.
const TICK_MS = 30_000;
const PRUNE_MS = 24 * 60 * 60 * 1000;

let lastTick: Date | null = null;
let running = false;

// What a routine does to its light
function actionFor(routine: {
  actionOn: boolean;
  brightness: number | null;
  kelvin: number | null;
  transitionMinutes: number;
}): LightStateChange {
  const transitionMs = routine.transitionMinutes * 60_000;
  if (!routine.actionOn) return { on: false, transitionMs };
  return {
    on: true,
    ...(routine.brightness !== null && { brightness: routine.brightness }),
    ...(routine.kelvin !== null && { kelvin: routine.kelvin }),
    transitionMs,
  };
}

async function tick(loc: Location) {
  if (running) return; // previous tick still busy (e.g. slow bridge): skip, the next one catches up
  running = true;

  const from = lastTick!;
  const now = new Date();
  try {
    const routines = await prisma.routines.findMany({
      where: { enabled: true },
      include: { light: true },
    });

    for (const routine of routines) {
      const firedAt = triggeredBetween(routine, from, now, loc);
      if (!firedAt) continue;

      const name = `"${routine.name}" (${routine.light.name})`;
      if (!routine.light.active) {
        logger.info(`Routine ${name} skipped: light is inactive`);
        await recordActivity(routine, "skipped", "Light is inactive");
        continue;
      }
      const conditions = checkConditions(routine, firedAt, loc);
      if (!conditions.ok) {
        logger.info(`Routine ${name} skipped: ${conditions.reason}`);
        await recordActivity(routine, "skipped", conditions.reason);
        continue;
      }

      try {
        await setBridgeLightState(routine.light.hueId, actionFor(routine));
        logger.info(`Routine ${name} ran`);
        await recordActivity(routine, "ran");
      } catch (err) {
        // One failing light shouldn't stop the other routines
        logger.error({ err }, `Routine ${name} failed`);
        await recordActivity(routine, "failed", err instanceof Error ? err.message : String(err));
      }
    }
    lastTick = now; // only move forward once this window was handled
  } catch (err) {
    // e.g. database unreachable: keep lastTick so the next tick retries this window
    logger.error({ err }, "Scheduler tick failed");
  } finally {
    running = false;
  }
}

// Called once when the server starts
export function startScheduler() {
  if (!config.SCHEDULER_ENABLED) {
    logger.info("Scheduler disabled (SCHEDULER_ENABLED=false)");
    return;
  }
  const { LATITUDE: lat, LONGITUDE: lon } = config;
  if (lat === undefined || lon === undefined) {
    logger.warn("Scheduler not started: LATITUDE and LONGITUDE are not configured");
    return;
  }

  // Start from "now": anything that was due while the server was off is not replayed
  lastTick = new Date();
  setInterval(() => tick({ lat, lon }), TICK_MS);

  // Keep the activity table small: drop old entries now and once a day
  void pruneActivity();
  setInterval(() => void pruneActivity(), PRUNE_MS);
  logger.info(
    `Scheduler started (every ${TICK_MS / 1000}s, time zone ${Intl.DateTimeFormat().resolvedOptions().timeZone})`,
  );
}
