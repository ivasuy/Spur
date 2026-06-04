/** Shared domain types used across repositories, services and routes. */

export type Sender = "user" | "ai";

export interface Conversation {
  id: string;
  channel: string;
  title: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  sender: Sender;
  text: string;
  createdAt: string;
}

export interface KnowledgeEntry {
  id: string;
  topic: string;
  content: string;
  sortOrder: number;
}

/** A single turn of conversation history passed to the LLM. */
export interface ChatTurn {
  role: Sender;
  content: string;
}
