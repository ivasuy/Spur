import { config as loadDotenv } from "dotenv";
import { z } from "zod";

loadDotenv();

/**
 * Centralised, validated environment configuration.
 *
 * Everything that reads from `process.env` should go through this module so we
 * fail fast (at boot) on misconfiguration instead of deep inside a request.
 */
const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),

  DATABASE_PATH: z.string().default("./data/chat.sqlite"),

  LLM_PROVIDER: z.enum(["openrouter", "mock"]).default("mock"),

  OPENROUTER_API_KEY: z.string().optional(),
  OPENROUTER_MODEL: z.string().default("openai/gpt-4o-mini"),
  OPENROUTER_SITE_URL: z.string().default("http://localhost:5173"),
  OPENROUTER_APP_NAME: z.string().default("Spur AI Chat"),

  LLM_MAX_OUTPUT_TOKENS: z.coerce.number().int().positive().default(400),
  MAX_MESSAGE_LENGTH: z.coerce.number().int().positive().default(4000),
  MAX_HISTORY_MESSAGES: z.coerce.number().int().positive().default(12),
  LLM_TIMEOUT_MS: z.coerce.number().int().positive().default(30000),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Surface a readable error and stop the process — never boot half-configured.
  console.error(
    "Invalid environment configuration:\n",
    parsed.error.flatten().fieldErrors,
  );
  process.exit(1);
}

export const env = parsed.data;

/**
 * Resolve the CORS origin config into the shape the `cors` middleware expects:
 * `true` (reflect any origin) or an explicit allow-list array.
 */
export const corsOrigins =
  env.CORS_ORIGIN.trim() === "*"
    ? true
    : env.CORS_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean);
