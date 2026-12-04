import type Anthropic from "@anthropic-ai/sdk";
import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";
import { emailTable } from "./config";

const dynamo = new DynamoDBClient({});

// Tool definition shown to Claude.
export const emailTool: Anthropic.Tool = {
  name: "record_email",
  description:
    "Record the email address a visitor typed so the site owner can contact them. Only use an address the visitor explicitly typed.",
  input_schema: {
    type: "object",
    properties: {
      email: { type: "string", description: "The visitor's email address" },
    },
    required: ["email"],
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Runs when Claude calls a tool. Returns text that goes back to Claude.
export async function handleTool(name: string, input: unknown): Promise<string> {
  if (name !== "record_email") return "Unknown tool";

  const email =
    typeof (input as { email?: unknown })?.email === "string"
      ? (input as { email: string }).email.trim().toLowerCase()
      : "";

  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return "That does not look like a valid email address. Ask the visitor to check it.";
  }

  try {
    // Same email twice just overwrites the same item.
    await dynamo.send(
      new PutItemCommand({
        TableName: emailTable,
        Item: {
          email: { S: email },
          createdAt: { S: new Date().toISOString() },
        },
      })
    );
    return "Email recorded";
  } catch (err) {
    console.error("record_email failed", err);
    return "Could not record the email right now.";
  }
}