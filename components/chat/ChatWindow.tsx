import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { maxChars, type ChatMessage } from "./useChat";

const SUGGESTIONS = [
  "What's your background?",
  "What have you built?",
  "What technologies do you use?",
];

type Props = {
  messages: ChatMessage[];
  loading: boolean;
  error: string | null;
  onSend: (text: string) => void;
  onReset: () => void;
  onClose: () => void;
};

export default function ChatWindow({
  messages,
  loading,
  error,
  onSend,
  onReset,
  onClose,
}: Props) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Focus the input when the window opens.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Keep the newest message in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, error]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || loading) return;
    onSend(draft);
    setDraft("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") onClose();
  };

  return (
    <div
      role="dialog"
      aria-label="Chat with Jesus's AI assistant"
      onKeyDown={onKeyDown}
      className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 z-50 flex h-[32rem] max-h-[75vh] w-[calc(100vw-2rem)] flex-col border border-ink/10 bg-cream shadow-2xl sm:w-96"
    >
      {/* Header */}
      <div className="flex items-start justify-between bg-burgundy px-4 py-3 text-cream">
        <div>
          <div className="font-serif text-lg italic leading-tight">
            Ask about my work
          </div>
          <div className="mt-0.5 text-[10px] uppercase tracking-[0.25em] text-cream/60">
            AI assistant
          </div>
        </div>
        <div className="flex items-center gap-3 pt-1">
          {messages.length > 0 && (
            <button
              onClick={onReset}
              className="text-[10px] uppercase tracking-widest text-cream/60 transition-colors hover:text-cream"
            >
              Clear
            </button>
          )}
          <button
            onClick={onClose}
            aria-label="Close chat"
            className="text-lg leading-none text-cream/70 transition-colors hover:text-cream"
          >
            ×
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
        aria-live="polite"
      >
        <div className="max-w-[85%] border border-ink/10 bg-white px-3 py-2 text-sm font-light leading-relaxed text-ink/80">
          Hi! I&apos;m an AI assistant that represents Jesus. Ask me about his
          background, projects, and experience.
        </div>

        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => onSend(s)}
                disabled={loading}
                className="border border-burgundy/40 px-3 py-1.5 text-xs text-burgundy transition-colors hover:bg-burgundy hover:text-cream disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] whitespace-pre-wrap px-3 py-2 text-sm font-light leading-relaxed ${
                m.role === "user"
                  ? "bg-burgundy text-cream"
                  : "border border-ink/10 bg-white text-ink/80"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="border border-ink/10 bg-white px-3 py-2 text-sm text-ink/50">
              <span className="animate-pulse">Thinking…</span>
            </div>
          </div>
        )}

        {error && (
          <div className="text-xs text-burgundy" role="alert">
            {error}
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Input */}
      <form onSubmit={submit} className="border-t border-ink/10 bg-white p-3">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={maxChars}
            placeholder="Type your question…"
            aria-label="Your message"
            disabled={loading}
            className="min-w-0 flex-1 border border-ink/20 bg-white px-3 py-2 text-sm text-ink outline-none placeholder:text-ink/40 focus:border-burgundy disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={loading || !draft.trim()}
            className="bg-burgundy px-4 py-2 text-xs uppercase tracking-widest text-cream transition-colors hover:bg-burgundy-light disabled:opacity-50"
          >
            Send
          </button>
        </div>
        <p className="mt-2 text-[10px] leading-snug text-ink/40">
          AI-generated answers can be imperfect. For anything important, please
          contact Jesus directly.
        </p>
      </form>
    </div>
  );
}