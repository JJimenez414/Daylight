import { prisma } from "../db/prisma.js";
import { getBridgeLights } from "../lib/hue.js";

// Inserts any bridge lights that aren't in the database yet.
// Existing lights (same hueId) are skipped, so this is safe to run repeatedly.
export async function syncLightsFromBridge() {
  const bridgeLights = await getBridgeLights();
  
  const result = await prisma.lights.createMany({
    data: bridgeLights, // [{ hueId, name }]; active defaults to true
    skipDuplicates: true,
  });

  return { created: result.count };
}