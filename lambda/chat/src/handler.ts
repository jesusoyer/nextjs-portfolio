import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from "aws-lambda";
import { allowedOrigins, replies } from "./config";
import { validateRequest } from "./validate";
import { runPipeline } from "./pipeline";

// CORS headers are added by the Function URL's own CORS settings, so this
// handler does NOT add them (doing both causes duplicate-header errors).
function json(statusCode: number, body: unknown): APIGatewayProxyResultV2 {
  return {
    statusCode,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  };
}

export const handler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> => {
  // Browsers always send an Origin header on cross-site POSTs.
  const origin = event.headers?.origin;
  if (origin && !allowedOrigins.includes(origin)) {
    return json(403, { error: "forbidden" });
  }

  let body: unknown;
  try {
    const raw = event.isBase64Encoded
      ? Buffer.from(event.body ?? "", "base64").toString("utf-8")
      : event.body ?? "";
    body = JSON.parse(raw);
  } catch {
    return json(400, { error: "invalid" });
  }

  const checked = validateRequest(body);
  if (!checked.ok) {
    return checked.error === "too_long"
      ? json(200, { reply: replies.tooLong })
      : json(400, { error: "invalid" });
  }

  try {
    const result = await runPipeline(checked.value.message, checked.value.history);
    // Log outcomes only. Never log visitor messages or email addresses.
    console.log(
      JSON.stringify({
        event: "chat",
        blocked: result.blocked,
        attempts: result.attempts,
        reason: result.reason, // the guard's own explanation, not visitor text
      })
    );
    return json(200, { reply: result.reply });
  } catch (err) {
    console.error("pipeline error", err);
    return json(200, { reply: replies.busy });
  }
};