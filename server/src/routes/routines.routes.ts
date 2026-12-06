import { Router } from "express";
import {
  getOneRoutine,
  getRoutines,
  patchRoutine,
  postRoutine,
  putRoutine,
  removeRoutine,
} from "../controller/routines.controller.js";

export const routinesRouter = Router();

routinesRouter.get("/", getRoutines);
routinesRouter.post("/", postRoutine);
routinesRouter.get("/:id", getOneRoutine);
routinesRouter.put("/:id", putRoutine); // edit
routinesRouter.patch("/:id", patchRoutine); // enable / disable
routinesRouter.delete("/:id", removeRoutine);
