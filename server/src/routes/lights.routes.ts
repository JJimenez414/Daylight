import { Router } from "express";
import { syncLights, getLights, stateLights } from "../controller/lights.controller.js";

export const LightRouter = Router();

LightRouter.post("/sync", syncLights);

LightRouter.get("/list", getLights);

LightRouter.patch("/:id/state", stateLights);
