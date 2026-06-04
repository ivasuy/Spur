import { Router } from "express";
import { env } from "../config/env.js";

export const healthRouter = Router();

/** Lightweight liveness probe + a peek at the active LLM provider. */
healthRouter.get("/", (_req, res) => {
  res.json({
    status: "ok",
    provider: env.LLM_PROVIDER,
    time: new Date().toISOString(),
  });
});
