import { env } from "../config/env.js";
import { conversationRepository } from "../repositories/conversation.repository.js";
import { messageRepository } from "../repositories/message.repository.js";
import { buildSystemPrompt } from "./knowledge.service.js";
import { generateReply, LlmError } from "./llm/index.js";
import { logger } from "../utils/logger.js";
import type { ChatTurn, Message } from "../types.js";

export interface SendMessageInput {
  message: string;
  sessionId?: string;
}

export interface SendMessageResult {
  reply: string;
  sessionId: string;
  /** Set when the message was truncated to MAX_MESSAGE_LENGTH. */
  truncated: boolean;
}

/** Friendly, channel-agnostic copy for each failure category. */
function friendlyErrorMessage(error: LlmError): string {
  switch (error.kind) {
    case "auth":
      return "I'm having trouble connecting to my AI service right now (a configuration issue on our end). Please email support@marlowesupply.co and we'll help straight away.";
    case "rate_limit":
      return "We're getting a lot of requests at the moment, so I couldn't respond. Please try again in a few seconds.";
    case "timeout":
      return "That took longer than expected and timed out. Could you try sending your message again?";
    default:
      return "Sorry — something went wrong on my side and I couldn't generate a reply. Please try again, or reach us at support@marlowesupply.co.";
  }
}

export const chatService = {
  /**
   * Core flow: persist the user message, call the LLM with bounded history and
   * the store knowledge, persist + return the AI reply. The AI reply is ALWAYS
   * persisted (even friendly error fallbacks) so the transcript stays complete.
   */
  async sendMessage(input: SendMessageInput): Promise<SendMessageResult> {
    const conversation = conversationRepository.findOrCreate(input.sessionId);

    // Guardrail: cap message length for cost/abuse control. We truncate rather
    // than reject so a slightly-too-long paste still "just works".
    const trimmed = input.message.trim();
    const truncated = trimmed.length > env.MAX_MESSAGE_LENGTH;
    const userText = truncated
      ? trimmed.slice(0, env.MAX_MESSAGE_LENGTH)
      : trimmed;

    messageRepository.create(conversation.id, "user", userText);

    // Build a bounded context window from recent history (already includes the
    // message we just stored).
    const recent = messageRepository.recentByConversation(
      conversation.id,
      env.MAX_HISTORY_MESSAGES,
    );
    const history: ChatTurn[] = recent.map((m) => ({
      role: m.sender,
      content: m.text,
    }));

    const systemPrompt = buildSystemPrompt();

    let reply: string;
    try {
      reply = await generateReply(systemPrompt, history);
    } catch (err) {
      if (err instanceof LlmError) {
        logger.warn("LLM call failed; returning friendly fallback", {
          kind: err.kind,
          conversationId: conversation.id,
        });
        reply = friendlyErrorMessage(err);
      } else {
        logger.error("Unexpected error during reply generation", {
          error: String(err),
        });
        reply = friendlyErrorMessage(new LlmError("unknown", "unknown"));
      }
    }

    messageRepository.create(conversation.id, "ai", reply);
    conversationRepository.touch(conversation.id);

    return { reply, sessionId: conversation.id, truncated };
  },

  /** Fetch a conversation's full transcript for the "reload" use-case. */
  getHistory(sessionId: string): { sessionId: string; messages: Message[] } | null {
    const conversation = conversationRepository.findById(sessionId);
    if (!conversation) return null;
    return {
      sessionId: conversation.id,
      messages: messageRepository.listByConversation(conversation.id),
    };
  },
};
