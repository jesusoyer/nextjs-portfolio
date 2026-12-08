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
  "https://resume.jesoyer.com",
];

export const emailTable = process.env.EMAIL_TABLE ?? "chat-emails";

// ---- Canned replies ---------------------------------------------------------
// These are what a visitor sees when something stops a normal answer.
// Each one says WHY, so nobody is left guessing.
export const replies = {
  // The question was off-topic or looked like an attempt to change her instructions.
  offTopic: `I'm here to talk about ${OWNER_NAME}'s career, projects, skills and experience. What would you like to know about his work?`,

  // Every draft failed the fact-check, so she won't guess.
  fallback: `I couldn't confirm an accurate answer to that from what I know about ${OWNER_NAME}, and I'd rather not guess. Every answer I give is checked against his real background first. Try rephrasing, or ask about his projects, experience or skills. You can also contact him directly.`,

  tooLong: "That message is a bit long. Could you shorten it and try again?",

  // Something went wrong on the AI side, or lots of people are chatting at once.
  busy: "I'm having trouble answering right now, possibly because a lot of people are chatting with me. Please try again in a minute.",
};