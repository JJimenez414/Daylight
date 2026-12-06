import type { RequestHandler } from "express";
import { listRecentActivity } from "../services/activity.service.js";

// GET /api/activity -> { results: [...] } (last 24 hours, newest first)
export const getActivity: RequestHandler = async (_req, res) => {
  res.json({ results: await listRecentActivity() });
};
