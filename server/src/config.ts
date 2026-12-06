import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().default(""),
  CLIENT_ORIGIN: z.string().default("http://localhost:5173"),
  HUE_BRIDGE_KEY: z.string().default(""),
  HUE_BRIDGE_IP: z.string().default(""),
  // Home location for sun calculations. Optional so tests/CI start without it.
  LATITUDE: z.coerce.number().min(-90).max(90).optional(),
  LONGITUDE: z.coerce.number().min(-180).max(180).optional(),
  // Run routines automatically. Set to "false" on a second copy of the server so lights aren't switched twice.
  SCHEDULER_ENABLED: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
});

export const config = envSchema.parse(process.env);
