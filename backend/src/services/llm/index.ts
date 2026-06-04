import { env } from "../../config/env.js";
import { logger } from "../../utils/logger.js";
import type { ChatTurn } from "../../types.js";
import { MockProvider } from "./mock.provider.js";
import { OpenRouterProvider } from "./openrouter.provider.js";
import { LlmError, type LlmProvider } from "./types.js";

/**
 * Lazily construct the configured provider once and reuse it.
 * An explicit real provider config should never silently downgrade to mock:
 * missing or invalid credentials are surfaced through the normal friendly
 * LLM-error path in chat.service.
 */
let provider: LlmProvider | null = null;

function getProvider(): LlmProvider {
  if (provider) return provider;

  if (env.LLM_PROVIDER === "openrouter") {
    provider = new OpenRouterProvider();
    logger.info("LLM provider initialised", { provider: provider.name });
    return provider;
  }

  provider = new MockProvider();
  logger.info("LLM provider initialised", { provider: provider.name });
  return provider;
}

/**
 * The single entry point the rest of the app uses to talk to an LLM.
 * Encapsulates provider selection so callers stay vendor-agnostic.
 */
export async function generateReply(
  systemPrompt: string,
  history: ChatTurn[],
): Promise<string> {
  return getProvider().generate(systemPrompt, history);
}

export { LlmError };
export type { LlmProvider };
