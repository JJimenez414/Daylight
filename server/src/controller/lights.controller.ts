import type { RequestHandler } from "express";
import { syncLightsFromBridge } from "../services/lights.service.js";

export const syncLights: RequestHandler = async (_req, res) => {
  const summary = await syncLightsFromBridge();
  res.json(summary);
};
