import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "./client.js";
import { logger } from "../utils/logger.js";

/**
 * Applies `schema.sql`. Idempotent: every statement uses `IF NOT EXISTS`.
 *
 * Pass `--reset` to drop existing tables first (handy for local development).
 * Run via: `npm run db:migrate` (or `npm run db:reset`).
 */
const __dirname = dirname(fileURLToPath(import.meta.url));

export function migrate(reset = false): void {
  if (reset) {
    logger.warn("Resetting database — dropping all tables");
    db.exec(`
      DROP TABLE IF EXISTS messages;
      DROP TABLE IF EXISTS conversations;
      DROP TABLE IF EXISTS knowledge_entries;
    `);
  }

  const schema = readFileSync(resolve(__dirname, "schema.sql"), "utf-8");
  db.exec(schema);
  logger.info("Migration complete");
}

// Allow running directly as a script.
const invokedDirectly = process.argv[1]
  ? fileURLToPath(import.meta.url) === resolve(process.argv[1])
  : false;

if (invokedDirectly) {
  const reset = process.argv.includes("--reset");
  migrate(reset);
}
