import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./utils/logger.js";
import "./db/client.js"; // open the DB connection at boot

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info("Server listening", {
    port: env.PORT,
    env: env.NODE_ENV,
    provider: env.LLM_PROVIDER,
  });
});

// Keep the process alive on unexpected errors — log instead of crashing.
process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection", { reason: String(reason) });
});
process.on("uncaughtException", (err) => {
  logger.error("Uncaught exception", { error: err.message });
});

// Graceful shutdown so the SQLite WAL is checkpointed cleanly.
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    logger.info("Shutting down", { signal });
    server.close(() => process.exit(0));
  });
}
