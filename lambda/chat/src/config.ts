import type { ModelSpec } from "./llm";

// ---- Who this twin represents -------------------------------------------
export const OWNER_NAME = "Jesus Oyervides Jr.";
export const SITE = "jesoyer.com";

// ---- Which model does which job -----------------------------------------
// Change a provider or model name here and nothing else needs to change.
// Make sure your API keys have access to the model names you put here.
export const models: Record<
  "inputGuard" | "twin" | "twinFallback" | "outputGuard",
  ModelSpec
> = {
  inputGuard: { provider: "openai", model: "gpt-5.4-nano" }, // cheap + fast yes/no check
  twin: { provider: "claude", model: "claude-sonnet-5-5" }, // writes the answer
  twinFallback: { provider: "openai", model: "gpt-5.4-mini" }, // used only if Claude errors
  outputGuard: { provider: "openai", model: "gpt-5.4-mini" }, // different provider than the writer
};

// ---- Limits ---------------------------------------------------------------
export const limits = {
  maxMessageChars: 500, // longest message a visitor can send
  maxHistoryTurns: 10, // how many earlier messages are sent back to the model
  maxHistoryCharsEach: 1500, // cap on each earlier message
  maxRetries: 2, // rewrites allowed if the output check rejects a draft
};

// ---- Browser origins allowed to call this function ------------------------
// (Also set the same list in the Function URL's CORS settings.)
export const allowedOrigins = [
  "https://jesoyer.com",
  "https://www.jesoyer.com",
  "http://localhost:3000",
  "https://resume.jesoyer.com"
];

export const emailTable = process.env.EMAIL_TABLE ?? "chat-emails";

// ---- Canned replies ---------------------------------------------------------
export const replies = {
  offTopic: `I'm here to talk about ${OWNER_NAME}'s career, projects, skills and experience. What would you like to know about his work?`,
  fallback: `I don't have a reliable answer to that. For anything beyond what's on this site, the best route is to contact ${OWNER_NAME} directly through the contact page.`,
  tooLong: "That message is a bit long. Could you shorten it and try again?",
  busy: "I'm having trouble right now. Please try again in a moment.",
};