import { prisma } from "../db/prisma.js";
import { logger } from "../lib/logger.js";

const DAY_MS = 24 * 60 * 60 * 1000;

// How long history is kept before pruneActivity() deletes it
const KEEP_DAYS = 30;

export type ActivityStatus = "ran" | "skipped" | "failed";

// The routine (with its light) as the scheduler loads it
type RoutineWithLight = {
  id: number;
  name: string;
  actionOn: boolean;
  brightness: number | null;
  kelvin: number | null;
  light: { id: number; name: string };
};

// Save one routine outcome. Never throws: a failed write must not make the scheduler
// retry the window (that would apply the routine to the light a second time).
export async function recordActivity(
  routine: RoutineWithLight,
  status: ActivityStatus,
  detail: string | null = null,
) {
  try {
    await prisma.activity.create({
      data: {
        status,
        detail,
        routineId: routine.id,
        lightId: routine.light.id,
        routineName: routine.name,
        lightName: routine.light.name,
        actionOn: routine.actionOn,
        brightness: routine.actionOn ? routine.brightness : null,
        kelvin: routine.actionOn ? routine.kelvin : null,
      },
    });
  } catch (err) {
    logger.error({ err }, `Couldn't save activity for routine ${routine.id}`);
  }
}

// Everything from the last 24 hours, newest first
export async function listRecentActivity() {
  return prisma.activity.findMany({
    where: { occurredAt: { gte: new Date(Date.now() - DAY_MS) } },
    orderBy: { occurredAt: "desc" },
  });
}

// Delete entries older than KEEP_DAYS. Never throws.
export async function pruneActivity() {
  try {
    const { count } = await prisma.activity.deleteMany({
      where: { occurredAt: { lt: new Date(Date.now() - KEEP_DAYS * DAY_MS) } },
    });
    if (count > 0) logger.info(`Pruned ${count} old activity entries`);
  } catch (err) {
    logger.error({ err }, "Couldn't prune activity");
  }
}
