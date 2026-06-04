import type { NextFunction, Request, Response } from "express";
import { logger } from "../utils/logger.js";

/** 404 handler for unknown routes. */
export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ error: "Not found" });
}

/**
 * Catch-all error handler. This is the last line of defence: any error thrown
 * in a route (including async, via the asyncHandler wrapper) lands here and is
 * returned as clean JSON instead of crashing the process.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // `next` is required for Express to recognise this as an error handler.
  _next: NextFunction,
): void {
  if (res.headersSent) return;

  // Client errors raised by body-parser (malformed JSON, payload too large)
  // carry a 4xx status — surface them as 400, not 500.
  const status = (err as { status?: number; statusCode?: number })?.status ??
    (err as { statusCode?: number })?.statusCode;
  if (typeof status === "number" && status >= 400 && status < 500) {
    res.status(400).json({ error: "Invalid request body." });
    return;
  }

  logger.error("Unhandled request error", {
    error: err instanceof Error ? err.message : String(err),
  });
  res.status(500).json({ error: "Something went wrong. Please try again." });
}

/** Wrap an async route handler so rejected promises reach `errorHandler`. */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}
