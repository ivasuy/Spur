const STORAGE_KEY = "spur.chat.sessionId";

/**
 * The session id is the server-generated conversation UUID. We persist it in
 * localStorage so the transcript survives a page reload. We deliberately do NOT
 * generate an id client-side — the server owns id creation on the first message.
 */
export function getStoredSessionId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function storeSessionId(id: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Ignore (private mode / storage disabled) — chat still works in-memory.
  }
}

export function clearSessionId(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* no-op */
  }
}
