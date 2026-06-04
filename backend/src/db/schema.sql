-- Spur AI Chat — database schema (SQLite)
-- This file is applied verbatim by `npm run db:migrate`.

-- A conversation maps 1:1 to a chat "session" surfaced to the frontend.
-- `channel` is forward-looking: today it's always 'web', but the column lets us
-- plug in WhatsApp / Instagram / Messenger later without a migration.
CREATE TABLE IF NOT EXISTS conversations (
  id          TEXT PRIMARY KEY,
  channel     TEXT NOT NULL DEFAULT 'web',
  title       TEXT,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Every user + AI turn is persisted here.
-- `sender` is constrained to the two roles we render in the UI.
CREATE TABLE IF NOT EXISTS messages (
  id              TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  sender          TEXT NOT NULL CHECK (sender IN ('user', 'ai')),
  text            TEXT NOT NULL,
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (conversation_id) REFERENCES conversations (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation
  ON messages (conversation_id, created_at);

-- Domain knowledge / FAQ entries that get injected into the system prompt.
-- Stored in the DB (rather than hardcoded) so it can be edited without a deploy
-- and so the prompt-assembly logic stays data-driven.
CREATE TABLE IF NOT EXISTS knowledge_entries (
  id          TEXT PRIMARY KEY,
  topic       TEXT NOT NULL,
  content     TEXT NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
