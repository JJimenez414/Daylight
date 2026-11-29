import { Router } from "express";
import { getOutside } from "../controller/outside.controller.js";

export const outsideRouter = Router();

outsideRouter.get("/", getOutside);
