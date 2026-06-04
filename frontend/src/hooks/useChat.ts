import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, fetchHistory, sendMessage } from "../lib/api";
import {
  clearSessionId,
  getStoredSessionId,
  storeSessionId,
} from "../lib/session";
import type { ChatMessage } from "../lib/types";

/** Client-side id for optimistic messages (server assigns its own ids). */
function localId() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export interface UseChat {
  messages: ChatMessage[];
  isSending: boolean;
  notice: string | null;
  sessionId: string | null;
  send: (text: string) => Promise<void>;
  reset: () => void;
  dismissNotice: () => void;
}

/**
 * Owns the full chat lifecycle: hydrating history on mount, optimistic user
 * messages, the in-flight state, and error/notice surfacing. Components stay
 * presentational.
 */
export function useChat(): UseChat {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  // Guard against overlapping sends (double-submit) without re-render churn.
  const inFlight = useRef(false);

  // Hydrate prior transcript on first mount, if we have a stored session.
  useEffect(() => {
    const stored = getStoredSessionId();
    if (!stored) return;
    setSessionId(stored);

    fetchHistory(stored)
      .then((data) => {
        setMessages(
          data.messages.map((m) => ({
            id: m.id,
            sender: m.sender,
            text: m.text,
            createdAt: m.createdAt,
          })),
        );
      })
      .catch(() => {
        // History fetch is best-effort; a fresh session is a fine fallback.
      });
  }, []);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || inFlight.current) return;

      inFlight.current = true;
      setIsSending(true);
      setNotice(null);

      const userMessage: ChatMessage = {
        id: localId(),
        sender: "user",
        text: trimmed,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMessage]);

      try {
        const res = await sendMessage(trimmed, sessionId);

        if (res.sessionId !== sessionId) {
          setSessionId(res.sessionId);
          storeSessionId(res.sessionId);
        }
        if (res.truncated) {
          setNotice(
            "Your message was long, so we trimmed it before sending it to the agent.",
          );
        }

        setMessages((prev) => [
          ...prev,
          {
            id: localId(),
            sender: "ai",
            text: res.reply,
            createdAt: new Date().toISOString(),
          },
        ]);
      } catch (err) {
        const message =
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.";
        setMessages((prev) => [
          ...prev,
          {
            id: localId(),
            sender: "ai",
            text: message,
            createdAt: new Date().toISOString(),
            isError: true,
          },
        ]);
      } finally {
        inFlight.current = false;
        setIsSending(false);
      }
    },
    [sessionId],
  );

  const reset = useCallback(() => {
    clearSessionId();
    setSessionId(null);
    setMessages([]);
    setNotice(null);
  }, []);

  const dismissNotice = useCallback(() => setNotice(null), []);

  return { messages, isSending, notice, sessionId, send, reset, dismissNotice };
}
