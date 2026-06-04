import type { HistoryResponse, SendMessageResponse } from "./types";

/**
 * Base URL for the backend. Empty in dev (Vite proxies /chat + /health),
 * set to the deployed backend origin in production via VITE_API_URL.
 */
const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

/** Error carrying a user-facing message the UI can render directly. */
export class ApiError extends Error {}

async function parseError(res: Response): Promise<never> {
  let message = "Something went wrong. Please try again.";
  try {
    const data = (await res.json()) as { error?: string };
    if (data?.error) message = data.error;
  } catch {
    // Non-JSON error body — keep the default message.
  }
  throw new ApiError(message);
}

export async function sendMessage(
  message: string,
  sessionId: string | null,
): Promise<SendMessageResponse> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/chat/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        ...(sessionId ? { sessionId } : {}),
      }),
    });
  } catch {
    // Network-level failure (server down, offline, CORS).
    throw new ApiError(
      "I couldn't reach the server. Check your connection and try again.",
    );
  }

  if (!res.ok) await parseError(res);
  return (await res.json()) as SendMessageResponse;
}

export async function fetchHistory(
  sessionId: string,
): Promise<HistoryResponse> {
  const res = await fetch(`${API_URL}/chat/${sessionId}/history`);
  if (!res.ok) await parseError(res);
  return (await res.json()) as HistoryResponse;
}
