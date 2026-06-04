export type Sender = "user" | "ai";

export interface ChatMessage {
  id: string;
  sender: Sender;
  text: string;
  createdAt: string;
  /** Local-only flag used to render error styling on a failed AI turn. */
  isError?: boolean;
}

export interface SendMessageResponse {
  reply: string;
  sessionId: string;
  truncated: boolean;
}

export interface HistoryResponse {
  sessionId: string;
  messages: Array<{
    id: string;
    conversationId: string;
    sender: Sender;
    text: string;
    createdAt: string;
  }>;
}
