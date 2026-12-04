import { ask } from "./llm";
import { models } from "./config";
import { inputGuardPrompt, outputGuardPrompt } from "./prompts";

// Pulls the first {...} object out of a model reply and parses it.
function parseJson<T>(raw: string): T | null {
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]) as T;
  } catch {
    return null;
  }
}

/**
 * Step 1: is this message allowed at all?
 * Fails CLOSED: if the guard errors or returns something unreadable, the
 * message is blocked. Change `return { allowed: false ... }` to `true` in
 * the catch/null cases if you would rather fail open.
 */
export async function inputGuard(
  message: string
): Promise<{ allowed: boolean; reason: string }> {
  try {
    const raw = await ask(
      models.inputGuard,
      inputGuardPrompt(),
      [{ role: "user", content: `<visitor_message>\n${message}\n</visitor_message>` }],
      { json: true }
    );
    const verdict = parseJson<{ allowed: boolean; reason?: string }>(raw);
    if (!verdict || typeof verdict.allowed !== "boolean") {
      return { allowed: false, reason: "unreadable guard reply" };
    }
    return { allowed: verdict.allowed, reason: verdict.reason ?? "" };
  } catch (err) {
    console.error("inputGuard error", err);
    return { allowed: false, reason: "guard error" };
  }
}

/**
 * Step 3: is the drafted reply supported by the background text?
 * Also fails closed.
 */
export async function outputGuard(
  question: string,
  reply: string
): Promise<{ supported: boolean; feedback: string }> {
  try {
    const raw = await ask(
      models.outputGuard,
      outputGuardPrompt(),
      [
        {
          role: "user",
          content: `<question>\n${question}\n</question>\n\n<reply>\n${reply}\n</reply>`,
        },
      ],
      { json: true }
    );
    const verdict = parseJson<{ supported: boolean; feedback?: string }>(raw);
    if (!verdict || typeof verdict.supported !== "boolean") {
      return { supported: false, feedback: "unreadable guard reply" };
    }
    return { supported: verdict.supported, feedback: verdict.feedback ?? "" };
  } catch (err) {
    console.error("outputGuard error", err);
    return { supported: false, feedback: "guard error" };
  }
}