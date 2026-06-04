import { randomUUID } from "node:crypto";
import { db } from "../db/client.js";
import type { Message, Sender } from "../types.js";

interface MessageRow {
  id: string;
  conversation_id: string;
  sender: Sender;
  text: string;
  created_at: string;
}

function toMessage(row: MessageRow): Message {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    sender: row.sender,
    text: row.text,
    createdAt: row.created_at,
  };
}

const insertStmt = db.prepare(
  `INSERT INTO messages (id, conversation_id, sender, text)
   VALUES (?, ?, ?, ?)`,
);
const listStmt = db.prepare(
  `SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC, rowid ASC`,
);
const recentStmt = db.prepare(
  `SELECT * FROM messages WHERE conversation_id = ?
   ORDER BY created_at DESC, rowid DESC LIMIT ?`,
);

export const messageRepository = {
  create(conversationId: string, sender: Sender, text: string): Message {
    const id = randomUUID();
    insertStmt.run(id, conversationId, sender, text);
    return toMessage({
      id,
      conversation_id: conversationId,
      sender,
      text,
      created_at: new Date().toISOString(),
    });
  },

  /** All messages for a conversation, oldest first (for rendering history). */
  listByConversation(conversationId: string): Message[] {
    return (listStmt.all(conversationId) as unknown as MessageRow[]).map(
      toMessage,
    );
  },

  /**
   * The most recent `limit` messages, returned oldest-first.
   * Used to build a bounded context window for the LLM.
   */
  recentByConversation(conversationId: string, limit: number): Message[] {
    const rows = recentStmt.all(conversationId, limit) as unknown as MessageRow[];
    return rows.reverse().map(toMessage);
  },
};
