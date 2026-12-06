import type { Request, RequestHandler } from "express";
import { HttpError } from "../lib/http-error.js";
import {
  createRoutine,
  deleteRoutine,
  getRoutine,
  listRoutines,
  listUpcomingRoutines,
  setRoutineEnabled,
  updateRoutine,
} from "../services/routines.service.js";

// The :id in the URL, as a number (400 if it isn't one)
function routineId(req: Request) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new HttpError(400, "Routine id must be a number");
  return id;
}

// POST /api/routines -> 201 with the saved routine
export const postRoutine: RequestHandler = async (req, res) => {
  const routine = await createRoutine(req.body);
  res.status(201).json(routine);
};

// GET /api/routines -> { results: [...] }
export const getRoutines: RequestHandler = async (_req, res) => {
  res.json({ results: await listRoutines() });
};

// GET /api/routines/upcoming -> { results: [...] }: today's routines still to run, earliest first
export const getUpcomingRoutines: RequestHandler = async (_req, res) => {
  res.json({ results: await listUpcomingRoutines() });
};

// GET /api/routines/:id -> the routine
export const getOneRoutine: RequestHandler = async (req, res) => {
  res.json(await getRoutine(routineId(req)));
};

// PUT /api/routines/:id -> the edited routine (full body, same rules as POST)
export const putRoutine: RequestHandler = async (req, res) => {
  res.json(await updateRoutine(routineId(req), req.body));
};

// PATCH /api/routines/:id  { enabled: boolean } -> the routine
export const patchRoutine: RequestHandler = async (req, res) => {
  res.json(await setRoutineEnabled(routineId(req), req.body));
};

// DELETE /api/routines/:id -> 204
export const removeRoutine: RequestHandler = async (req, res) => {
  await deleteRoutine(routineId(req));
  res.status(204).end();
};
