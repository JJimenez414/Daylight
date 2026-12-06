import { prisma } from "../db/prisma.js";
import {
  getBridgeLights,
  setBridgeLightState,
  type BridgeLight,
  type LightStateChange,
} from "../lib/hue.js";
import { HttpError } from "../lib/http-error.js";
import { logger } from "../lib/logger.js";

// Inserts any bridge lights that aren't in the database yet.
// Existing lights (same hueId) are skipped, so this is safe to run repeatedly.
export async function syncLightsFromBridge() {
  const bridgeLights = await getBridgeLights();

  const result = await prisma.lights.createMany({
    // Only the columns the table has; live state stays on the bridge. active defaults to true
    data: bridgeLights.map((l) => ({ hueId: l.hueId, name: l.name })),
    skipDuplicates: true,
  });

  return { created: result.count };
}

// Lights from the database, each with its live state (on, brightness, kelvin) from the bridge.
// If the bridge can't be reached (e.g. away from home), lights still load with on: false, brightness: 0.
export async function getLightsFromBridge() {
  const lights = await prisma.lights.findMany({
    orderBy: { name: "asc" },
  });

  let bridgeLights: BridgeLight[] = [];
  try {
    bridgeLights = await getBridgeLights();
  } catch (err) {
    logger.warn({ err }, "Couldn't read live state from the Hue bridge; using defaults");
  }

  // Look up each light's live state by hueId
  const liveById = new Map(bridgeLights.map((l) => [l.hueId, l]));

  const results = lights.map((light) => {
    const live = liveById.get(light.hueId);
    return {
      ...light,
      on: live?.on ?? false,
      brightness: live?.brightness ?? 0,
      kelvin: live?.kelvin ?? null,
    };
  });

  return { results };
}

// Turns a light on/off and/or sets its brightness, by database id.
export async function setLightState(id: number, change: LightStateChange) {
  // 1. Check the input: req.body is whatever the browser sent
  if (change.on === undefined && change.brightness === undefined) {
    throw new HttpError(400, "Send at least one of: on, brightness");
  }
  if (change.on !== undefined && typeof change.on !== "boolean") {
    throw new HttpError(400, "on must be true or false");
  }
  if (
    change.brightness !== undefined &&
    (!Number.isInteger(change.brightness) || change.brightness < 1 || change.brightness > 100)
  ) {
    throw new HttpError(400, "brightness must be a whole number from 1 to 100");
  }

  // 2. Find the light; this is where the hueId comes from
  const light = await prisma.lights.findUnique({ where: { id } });
  if (!light) {
    throw new HttpError(404, `Light ${id} not found`);
  }
  if (!light.active) {
    throw new HttpError(409, `${light.name} is inactive; the app doesn't control it`);
  }

  // 3. Tell the bridge: only the two allowed fields, never the raw body
  await setBridgeLightState(light.hueId, { on: change.on, brightness: change.brightness });
}
