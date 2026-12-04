import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";

export type Msg = { role: "user" | "assistant"; content: string };
export type Provider = "openai" | "claude";
export type ModelSpec = { provider: Provider; model: string };
export type ToolHandler = (name: string, input: unknown) => Promise<string>;

export type AskOptions = {
  json?: boolean; // ask OpenAI for a JSON object (Claude is told in the prompt)
  tools?: Anthropic.Tool[]; // Claude only
  onTool?: ToolHandler; // runs when Claude calls a tool
};

// Clients are created on first use. They read OPENAI_API_KEY and
// ANTHROPIC_API_KEY from the Lambda's environment variables.
let openaiClient: OpenAI | undefined;
let anthropicClient: Anthropic | undefined;
const openai = () => (openaiClient ??= new OpenAI());
const anthropic = () => (anthropicClient ??= new Anthropic());

async function askOpenAI(
  model: string,
  system: string,
  messages: Msg[],
  opts: AskOptions
): Promise<string> {
  const r = await openai().chat.completions.create({
    model,
    messages: [{ role: "system", content: system }, ...messages],
    ...(opts.json ? { response_format: { type: "json_object" as const } } : {}),
  });
  return r.choices[0]?.message?.content ?? "";
}

async function askClaude(
  model: string,
  system: string,
  messages: Msg[],
  opts: AskOptions
): Promise<string> {
  const convo: Anthropic.MessageParam[] = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));
  const useTools = !!(opts.tools && opts.tools.length && opts.onTool);

  // Allow a few tool round-trips (e.g. record_email), then force a text answer.
  for (let round = 0; round < 4; round++) {
    const r = await anthropic().messages.create({
      model,
      max_tokens: 1024,
      system, // Claude takes the system prompt as its own field
      messages: convo,
      ...(useTools ? { tools: opts.tools } : {}),
    });

    if (r.stop_reason !== "tool_use" || !useTools) {
      return r.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("\n")
        .trim();
    }

    convo.push({ role: "assistant", content: r.content });
    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const block of r.content) {
      if (block.type === "tool_use") {
        const out = await opts.onTool!(block.name, block.input);
        results.push({ type: "tool_result", tool_use_id: block.id, content: out });
      }
    }
    convo.push({ role: "user", content: results });
  }
  return "";
}

export function ask(
  spec: ModelSpec,
  system: string,
  messages: Msg[],
  opts: AskOptions = {}
): Promise<string> {
  return spec.provider === "claude"
    ? askClaude(spec.model, system, messages, opts)
    : askOpenAI(spec.model, system, messages, opts);
}