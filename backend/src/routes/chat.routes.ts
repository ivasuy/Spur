import { Router } from "express";
import { z } from "zod";
import { chatService } from "../services/chat.service.js";
import { asyncHandler } from "../middleware/errorHandler.js";

export const chatRouter = Router();

/**
 * Request body for POST /chat/message.
 * - message: non-empty after trimming; hard upper bound to reject absurd
 *   payloads before they ever hit the service/LLM.
 * - sessionId: optional UUID identifying an existing conversation.
 */
const sendMessageSchema = z.object({
  message: z
    .string({ required_error: "message is required" })
    .trim()
    .min(1, "Message cannot be empty.")
    // Generous hard cap (the service applies the finer MAX_MESSAGE_LENGTH limit).
    .max(20000, "Message is too long."),
  sessionId: z.string().uuid("sessionId must be a valid UUID.").optional(),
});

chatRouter.post(
  "/message",
  asyncHandler(async (req, res) => {
    const parsed = sendMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? "Invalid request.",
      });
      return;
    }

    const result = await chatService.sendMessage(parsed.data);
    res.json(result);
  }),
);

const sessionParamSchema = z.object({
  sessionId: z.string().uuid("sessionId must be a valid UUID."),
});

chatRouter.get(
  "/:sessionId/history",
  asyncHandler(async (req, res) => {
    const parsed = sessionParamSchema.safeParse(req.params);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message });
      return;
    }

    const history = chatService.getHistory(parsed.data.sessionId);
    if (!history) {
      // Unknown session -> empty transcript (not an error for the client).
      res.json({ sessionId: parsed.data.sessionId, messages: [] });
      return;
    }
    res.json(history);
  }),
);
