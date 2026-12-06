import { Router } from "express";
import { getActivity } from "../controller/activity.controller.js";

export const activityRouter = Router();

activityRouter.get("/", getActivity);
