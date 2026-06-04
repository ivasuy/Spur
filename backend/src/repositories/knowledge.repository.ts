import { db } from "../db/client.js";
import type { KnowledgeEntry } from "../types.js";

interface KnowledgeRow {
  id: string;
  topic: string;
  content: string;
  sort_order: number;
}

const listStmt = db.prepare(
  `SELECT * FROM knowledge_entries ORDER BY sort_order ASC, rowid ASC`,
);

export const knowledgeRepository = {
  list(): KnowledgeEntry[] {
    return (listStmt.all() as unknown as KnowledgeRow[]).map((row) => ({
      id: row.id,
      topic: row.topic,
      content: row.content,
      sortOrder: row.sort_order,
    }));
  },
};
