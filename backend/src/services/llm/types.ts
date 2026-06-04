import type { ChatTurn } from "../../types.js";

/**
 * The contract every LLM provider implements. Keeping this narrow means the
 * rest of the app never imports a vendor SDK directly — swapping OpenRouter for
 * a direct OpenAI/Anthropic client (or a mock) is a one-line factory change.
 */
export interface LlmProvider {
  readonly name: string;
  /**
   * Generate a single assistant reply.
   * @param systemPrompt Fully-assembled system prompt (persona + knowledge).
   * @param history Prior turns, oldest-first, already bounded by the caller.
   */
  generate(systemPrompt: string, history: ChatTurn[]): Promise<string>;
}

/** Categories of failure we translate into friendly, user-facing messages. */
export type LlmErrorKind =
  | "auth" // missing / invalid API key
  | "rate_limit" // 429
  | "timeout" // request exceeded LLM_TIMEOUT_MS
  | "upstream" // provider 5xx or network error
  | "empty" // provider returned no usable content
  | "unknown";

export class LlmError extends Error {
  constructor(
    public readonly kind: LlmErrorKind,
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = "LlmError";
  }
}
