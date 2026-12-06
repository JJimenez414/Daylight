import { Router } from "express";
import {
  getOneRoutine,
  getRoutines,
  getUpcomingRoutines,
  patchRoutine,
  postRoutine,
  putRoutine,
  removeRoutine,
} from "../controller/routines.controller.js";

export const routinesRouter = Router();

routinesRouter.get("/", getRoutines);
routinesRouter.post("/", postRoutine);
routinesRouter.get("/upcoming", getUpcomingRoutines); // before /:id so "upcoming" isn't read as an id
routinesRouter.get("/:id", getOneRoutine);
routinesRouter.put("/:id", putRoutine); // edit
routinesRouter.patch("/:id", patchRoutine); // enable / disable
routinesRouter.delete("/:id", removeRoutine);
