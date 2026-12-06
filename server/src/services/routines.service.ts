import { z } from "zod";
import { prisma } from "../db/prisma.js";
import { config } from "../config.js";
import { HttpError } from "../lib/http-error.js";
import { upcomingToday } from "../scheduler/schedule.js";

// "HH:MM", 24-hour, e.g. "07:30" or "23:05"
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour HH:MM, e.g. 07:30");

// What POST /api/routines accepts. Mirrors the routines table, including its CHECK constraints,
// so bad input gets a clear 400 here instead of a database error.
export const routineInputSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(100),
    enabled: z.boolean().default(true),
    lightId: z.number().int().positive(),

    // Trigger
    triggerType: z.enum(["sun", "time"]),
    sunEvent: z.enum(["sunrise", "sunset"]).nullable().default(null),
    offsetMinutes: z.number().int().min(-240).max(240).default(0),

    // Conditions (null = no condition)
    maxSunElevation: z.number().min(-90).max(90).nullable().default(null),
    startTime: time.nullable().default(null),
    endTime: time.nullable().default(null),
    days: z.number().int().min(1, "Pick at least one day").max(127).default(127),

    // Action
    actionOn: z.boolean().default(true),
    brightness: z.number().int().min(1).max(100).nullable().default(null),
    kelvin: z.number().int().min(2000).max(6500).nullable().default(null),
    transitionMinutes: z.number().int().min(0).max(120).default(0),
  })
  // Rules that depend on more than one field
  .superRefine((r, ctx) => {
    if (r.triggerType === "sun" && !r.sunEvent) {
      ctx.addIssue({ code: "custom", path: ["sunEvent"], message: "Pick sunrise or sunset" });
    }
    if (r.triggerType === "time" && !r.startTime) {
      ctx.addIssue({ code: "custom", path: ["startTime"], message: "Pick a time for the trigger" });
    }
  });

export type RoutineInput = z.infer<typeof routineInputSchema>;

// Validate the body and check its light. Returns the data ready to save.
// Shared by create and edit, so both follow exactly the same rules.
async function prepareRoutine(body: unknown) {
  const input = routineInputSchema.parse(body); // throws ZodError -> 400 with the list of problems

  const light = await prisma.lights.findUnique({ where: { id: input.lightId } });
  if (!light) {
    throw new HttpError(400, `Light ${input.lightId} doesn't exist`);
  }
  if (!light.active) {
    throw new HttpError(409, `${light.name} is inactive; the app doesn't control it`);
  }

  const isSun = input.triggerType === "sun";
  return {
    ...input,
    // Only keep fields that mean something for this trigger/action
    sunEvent: isSun ? input.sunEvent : null,
    offsetMinutes: isSun ? input.offsetMinutes : 0,
    brightness: input.actionOn ? input.brightness : null,
    kelvin: input.actionOn ? input.kelvin : null,
  };
}

// 404 if there's no routine with this id
async function ensureExists(id: number) {
  const exists = await prisma.routines.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw new HttpError(404, `Routine ${id} not found`);
}

// Validate, check the light, and save. Returns the new routine.
export async function createRoutine(body: unknown) {
  return prisma.routines.create({ data: await prepareRoutine(body) });
}

// One routine (for the edit page)
export async function getRoutine(id: number) {
  const routine = await prisma.routines.findUnique({ where: { id } });
  if (!routine) throw new HttpError(404, `Routine ${id} not found`);
  return routine;
}

// Replace a routine with an edited version (same rules as create)
export async function updateRoutine(id: number, body: unknown) {
  await ensureExists(id);
  return prisma.routines.update({ where: { id }, data: await prepareRoutine(body) });
}

// Switch a routine on or off without touching anything else
export async function setRoutineEnabled(id: number, body: unknown) {
  const { enabled } = z.object({ enabled: z.boolean() }).parse(body);
  await ensureExists(id);
  return prisma.routines.update({ where: { id }, data: { enabled } });
}

export async function deleteRoutine(id: number) {
  await ensureExists(id);
  await prisma.routines.delete({ where: { id } });
}

// All routines, newest first, with the name of their light (for the dashboard card)
export async function listRoutines() {
  return prisma.routines.findMany({
    orderBy: { id: "desc" },
    include: { light: { select: { name: true } } },
  });
}

// Today's routines that haven't triggered yet, earliest first (for the "Up next" card).
// Only enabled routines on active lights that would actually run.
export async function listUpcomingRoutines(now = new Date()) {
  const { LATITUDE: lat, LONGITUDE: lon } = config;
  if (lat === undefined || lon === undefined) {
    throw new HttpError(503, "LATITUDE and LONGITUDE are not configured");
  }

  const routines = await prisma.routines.findMany({
    where: { enabled: true, light: { active: true } },
    include: { light: { select: { name: true } } },
  });

  return upcomingToday(routines, now, { lat, lon }).map(({ routine, at }) => ({
    ...routine,
    triggerAt: at.toISOString(),
  }));
}
