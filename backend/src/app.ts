import express from "express";
import cors from "cors";
import { corsOrigins } from "./config/env.js";
import { chatRouter } from "./routes/chat.routes.js";
import { healthRouter } from "./routes/health.routes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

/** Build the Express app. Separated from server bootstrap for testability. */
export function createApp() {
  const app = express();

  app.use(cors({ origin: corsOrigins }));
  // Bounded JSON body — a defensive cap so huge payloads are rejected early.
  app.use(express.json({ limit: "100kb" }));

  app.use("/health", healthRouter);
  app.use("/chat", chatRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
