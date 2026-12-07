import type { RequestHandler } from "express";
import {
  syncLightsFromBridge,
  getLightsFromBridge,
  setLightState,
} from "../services/lights.service.js";
import { HttpError } from "../lib/http-error.js";

export const syncLights: RequestHandler = async (_req, res) => {
  const summary = await syncLightsFromBridge();
  res.json(summary);
};

export const getLights: RequestHandler = async (_req, res) => {
  const lights = await getLightsFromBridge();
  res.json(lights);
};

export const stateLights: RequestHandler = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    throw new HttpError(400, "Light id must be a number");
  }

  await setLightState(id, req.body ?? {});
  res.status(204).end(); // success, nothing to send back
};
