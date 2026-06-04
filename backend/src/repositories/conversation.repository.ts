import { randomUUID } from "node:crypto";
import { db } from "../db/client.js";
import type { Conversation } from "../types.js";

/** Raw row shape as stored in SQLite (snake_case). */
interface ConversationRow {
  id: string;
  channel: string;
  title: string | null;
  created_at: string;
  updated_at: string;
}

function toConversation(row: ConversationRow): Conversation {
  return {
    id: row.id,
    channel: row.channel,
    title: row.title,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const insertStmt = db.prepare(
  `INSERT INTO conversations (id, channel) VALUES (?, ?)`,
);
const findStmt = db.prepare(`SELECT * FROM conversations WHERE id = ?`);
const touchStmt = db.prepare(
  `UPDATE conversations
   SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
   WHERE id = ?`,
);

export const conversationRepository = {
  create(channel = "web"): Conversation {
    const id = randomUUID();
    insertStmt.run(id, channel);
    return toConversation(findStmt.get(id) as unknown as ConversationRow);
  },

  findById(id: string): Conversation | null {
    const row = findStmt.get(id) as unknown as ConversationRow | undefined;
    return row ? toConversation(row) : null;
  },

  /**
   * Returns the conversation for `id`, creating it if it doesn't exist.
   * This makes the chat endpoint tolerant of client-supplied session ids
   * without a separate "create session" round-trip.
   */
  findOrCreate(id?: string, channel = "web"): Conversation {
    if (id) {
      const existing = this.findById(id);
      if (existing) return existing;
      // Honour a client-provided id so the session id stays stable on reload.
      insertStmt.run(id, channel);
      return toConversation(findStmt.get(id) as unknown as ConversationRow);
    }
    return this.create(channel);
  },

  touch(id: string): void {
    touchStmt.run(id);
  },
};
