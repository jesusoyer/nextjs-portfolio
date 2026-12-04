import { limits } from "./config";
import type { Msg } from "./llm";

export type ValidRequest = { message: string; history: Msg[] };

/**
 * Checks the request body and cleans up the history.
 * Returns an error string if the request should be rejected.
 */
export function validateRequest(
  body: unknown
): { ok: true; value: ValidRequest } | { ok: false; error: "invalid" | "too_long" } {
  if (typeof body !== "object" || body === null) return { ok: false, error: "invalid" };
  const { message, history } = body as { message?: unknown; history?: unknown };

  if (typeof message !== "string" || !message.trim()) return { ok: false, error: "invalid" };
  if (message.length > limits.maxMessageChars) return { ok: false, error: "too_long" };

  // Keep only well-formed, reasonably short earlier messages.
  const cleaned: Msg[] = [];
  if (Array.isArray(history)) {
    for (const item of history.slice(-limits.maxHistoryTurns)) {
      const m = item as { role?: unknown; content?: unknown };
      if ((m?.role !== "user" && m?.role !== "assistant") || typeof m.content !== "string") continue;
      const content = m.content.slice(0, limits.maxHistoryCharsEach);
      if (!content.trim()) continue;

      // Claude needs the chat to start with "user" and alternate roles.
      if (cleaned.length === 0 && m.role !== "user") continue;
      const last = cleaned[cleaned.length - 1];
      if (last && last.role === m.role) {
        last.content += "\n" + content;
      } else {
        cleaned.push({ role: m.role, content });
      }
    }
  }
  // The new message is a "user" message, so history must not end on "user".
  if (cleaned.length && cleaned[cleaned.length - 1].role === "user") cleaned.pop();

  return { ok: true, value: { message: message.trim(), history: cleaned } };
}