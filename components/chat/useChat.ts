import { useCallback, useRef, useState } from "react";

export type ChatMessage = { role: "user" | "assistant"; content: string };

// Set NEXT_PUBLIC_CHAT_API_URL in .env.local (and in the Amplify console).
// It is the Lambda Function URL. If it's missing, the widget doesn't render.
const API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL;

export const chatEnabled = Boolean(API_URL);
export const maxChars = 500; // keep in sync with limits.maxMessageChars in the Lambda
const HISTORY_TURNS = 10; // earlier messages sent along for context
const TIMEOUT_MS = 45_000; // a bit longer than the Lambda's 30 second timeout

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false); // blocks double-sends

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, maxChars);
      if (!text || busy.current || !API_URL) return;

      busy.current = true;
      setError(null);
      setLoading(true);

      const history = messages.slice(-HISTORY_TURNS);
      setMessages((prev) => [...prev, { role: "user", content: text }]);

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

      try {
        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, history }),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = (await res.json()) as { reply?: unknown };
        const reply = data.reply;
        if (typeof reply !== "string" || !reply) throw new Error("Bad response");

        setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      } catch {
        setError("Sorry, something went wrong. Please try again.");
      } finally {
        clearTimeout(timer);
        busy.current = false;
        setLoading(false);
      }
    },
    [messages]
  );

  const reset = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return { messages, loading, error, send, reset };
}