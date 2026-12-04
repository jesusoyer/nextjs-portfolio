import { ask, type Msg } from "./llm";
import { models, limits, replies } from "./config";
import { inputGuard, outputGuard } from "./guards";
import { twinPrompt } from "./prompts";
import { emailTool, handleTool } from "./tools";

export type PipelineResult = {
  reply: string;
  blocked: boolean; // true if the input guard refused the message
  attempts: number; // how many drafts were written
  reason?: string; // the input guard's reason when it blocked (safe to log)
};

/** Writes one draft. Uses Claude (with the email tool); falls back to OpenAI if Claude fails. */
async function draft(system: string, messages: Msg[]): Promise<string> {
  try {
    return await ask(models.twin, system, messages, {
      tools: [emailTool],
      onTool: handleTool,
    });
  } catch (err) {
    console.error("twin model failed, using fallback", err);
    return ask(models.twinFallback, system, messages);
  }
}

/**
 * Guardrail flow:
 *   1. input guard      -> refuse off-topic / injection attempts cheaply
 *   2. twin writes      -> Claude, from the background text only
 *   3. output guard     -> a different provider fact-checks the draft
 *   4. retry or fallback
 *
 * The input guard runs BEFORE the twin (not in parallel) because the twin
 * can call tools; a blocked message must never trigger a side effect.
 */
export async function runPipeline(message: string, history: Msg[]): Promise<PipelineResult> {
  const gate = await inputGuard(message);
  if (!gate.allowed) {
    return { reply: replies.offTopic, blocked: true, attempts: 0, reason: gate.reason };
  }

  const baseSystem = twinPrompt();
  const messages: Msg[] = [...history, { role: "user", content: message }];
  let feedback = "";

  for (let attempt = 1; attempt <= limits.maxRetries + 1; attempt++) {
    const system = feedback
      ? `${baseSystem}\n\nYour previous draft was rejected by a fact-checker: ${feedback}\nWrite a new answer using ONLY facts from the background. If you are not sure, say you don't know.`
      : baseSystem;

    const text = await draft(system, messages);
    if (!text) continue;

    const verdict = await outputGuard(message, text);
    if (verdict.supported) {
      return { reply: text, blocked: false, attempts: attempt };
    }
    feedback = verdict.feedback;
  }

  return { reply: replies.fallback, blocked: false, attempts: limits.maxRetries + 1 };
}