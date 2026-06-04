import { existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";

/**
 * Single shared SQLite connection for the process.
 *
 * We use Node's built-in `node:sqlite` (stable from Node 22.5+) instead of a
 * native addon like better-sqlite3 — it needs zero compilation, has a
 * synchronous API that keeps the data layer simple, and is fast enough for
 * this workload. WAL mode improves read/write concurrency; foreign-key
 * enforcement is opt-in in SQLite so we enable it explicitly.
 */
const dbPath = resolve(process.cwd(), env.DATABASE_PATH);

const dir = dirname(dbPath);
if (!existsSync(dir)) {
  mkdirSync(dir, { recursive: true });
}

export const db = new DatabaseSync(dbPath);

db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

logger.info("SQLite connected", { path: dbPath });
