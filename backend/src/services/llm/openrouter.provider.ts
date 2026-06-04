import OpenAI, { APIError } from "openai";
import { env } from "../../config/env.js";
import { logger } from "../../utils/logger.js";
import type { ChatTurn } from "../../types.js";
import { LlmError, type LlmProvider } from "./types.js";

/**
 * Real LLM provider backed by OpenRouter (https://openrouter.ai).
 *
 * OpenRouter exposes an OpenAI-compatible API, so we reuse the official `openai`
 * SDK and just point `baseURL` at OpenRouter. One key gives access to many
 * models (OpenAI, Anthropic, Llama, …) selectable via OPENROUTER_MODEL.
 */
export class OpenRouterProvider implements LlmProvider {
  readonly name = "openrouter";
  private readonly client: OpenAI;

  constructor() {
    if (!env.OPENROUTER_API_KEY) {
      // Fail loudly at construction rather than on the first user message.
      throw new LlmError(
        "auth",
        "OPENROUTER_API_KEY is not set. Set it in .env or use LLM_PROVIDER=mock.",
      );
    }

    this.client = new OpenAI({
      apiKey: env.OPENROUTER_API_KEY,
      baseURL: "https://openrouter.ai/api/v1",
      timeout: env.LLM_TIMEOUT_MS,
      maxRetries: 2,
      defaultHeaders: {
        // Optional attribution shown on the OpenRouter dashboard.
        "HTTP-Referer": env.OPENROUTER_SITE_URL,
        "X-Title": env.OPENROUTER_APP_NAME,
      },
    });
  }

  async generate(systemPrompt: string, history: ChatTurn[]): Promise<string> {
    const messages = [
      { role: "system" as const, content: systemPrompt },
      ...history.map((turn) => ({
        role: turn.role === "ai" ? ("assistant" as const) : ("user" as const),
        content: turn.content,
      })),
    ];

    try {
      const completion = await this.client.chat.completions.create({
        model: env.OPENROUTER_MODEL,
        messages,
        max_tokens: env.LLM_MAX_OUTPUT_TOKENS,
        temperature: 0.4,
      });

      const reply = completion.choices[0]?.message?.content?.trim();
      if (!reply) {
        throw new LlmError("empty", "Model returned an empty response.");
      }
      return reply;
    } catch (err) {
      throw this.normaliseError(err);
    }
  }

  /** Map SDK/network errors into our typed LlmError categories. */
  private normaliseError(err: unknown): LlmError {
    if (err instanceof LlmError) return err;

    if (err instanceof APIError) {
      const status = err.status ?? 0;
      logger.error("OpenRouter API error", { status, message: err.message });
      if (status === 401 || status === 403) {
        return new LlmError("auth", "Invalid or unauthorized API key.", err);
      }
      if (status === 429) {
        return new LlmError("rate_limit", "Rate limit exceeded.", err);
      }
      if (status >= 500) {
        return new LlmError("upstream", "The model provider is unavailable.", err);
      }
      return new LlmError("unknown", err.message, err);
    }

    // OpenAI SDK throws APIConnectionTimeoutError (name) on timeout/abort.
    const name = (err as { name?: string })?.name ?? "";
    if (name.toLowerCase().includes("timeout") || name === "AbortError") {
      return new LlmError("timeout", "The model took too long to respond.", err);
    }

    logger.error("Unexpected LLM error", { error: String(err) });
    return new LlmError("upstream", "Failed to reach the model provider.", err);
  }
}
