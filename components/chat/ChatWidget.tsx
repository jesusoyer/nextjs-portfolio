import { useState } from "react";
import ChatWindow from "./ChatWindow";
import { chatEnabled, useChat } from "./useChat";

// Floating button + chat window. Render this once in pages/_app.tsx.
export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const { messages, loading, error, send, reset } = useChat();

  // No API URL configured (e.g. missing env var): show nothing.
  if (!chatEnabled) return null;

  return (
    <>
      {open && (
        <ChatWindow
          messages={messages}
          loading={loading}
          error={error}
          onSend={send}
          onReset={reset}
          onClose={() => setOpen(false)}
        />
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Open chat with Jesus's AI assistant"}
        className="fixed bottom-4 right-4 z-50 bg-burgundy px-5 py-3 text-xs uppercase tracking-wider text-cream shadow-lg transition-colors hover:bg-burgundy-light sm:bottom-6 sm:right-6"
      >
        {open ? "Close" : "Ask my AI"}
      </button>
    </>
  );
}