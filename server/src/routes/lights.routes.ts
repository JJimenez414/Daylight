import { Router } from "express";
import { syncLights } from "../controller/lights.controller.js";

export const LightRouter = Router()

LightRouter.post("/sync", syncLights)