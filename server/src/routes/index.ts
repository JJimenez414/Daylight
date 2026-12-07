import { Router } from "express";
import { activityRouter } from "./activity.routes.js";
import { healthRouter } from "./health.routes.js";
import { LightRouter } from "./lights.routes.js";
import { outsideRouter } from "./outside.routes.js";
import { routinesRouter } from "./routines.routes.js";

export const apiRouter = Router();

apiRouter.use("/activity", activityRouter);
apiRouter.use("/health", healthRouter);
apiRouter.use("/lights", LightRouter);
apiRouter.use("/outside", outsideRouter);
apiRouter.use("/routines", routinesRouter);
