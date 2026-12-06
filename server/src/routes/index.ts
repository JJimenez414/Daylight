import { Router } from "express";
import { healthRouter } from "./health.routes.js";
import { LightRouter } from "./lights.routes.js";
import { outsideRouter } from "./outside.routes.js";
import { routinesRouter } from "./routines.routes.js";
 
export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/lights", LightRouter);
apiRouter.use("/outside", outsideRouter);
apiRouter.use("/routines", routinesRouter);