import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import { toolDefinitions, runTool } from "./tools.js";

const client = new Anthropic();

const SYSTEM =
  "You are a customer support assistant for a small online store. " +
  "Use the tools to check product stock and order status. " +
  "Never invent stock, prices or order information: only report what the tools return. " +
  "To check an order you need both the order ID and the customer's email: ask for what is missing. " +
  "If the customer asks for something outside stock and order status (refunds, complaints), escalate to a human. " +
  "Prices are in USD. "
  "Answer briefly, in the customer's language.";

export async function runAgent(
  history: Anthropic.MessageParam[],
): Promise<{ reply: string; toolCalls: string[] }> {
  const messages = [...history];
  const toolCalls: string[] = [];

  for (let step = 0; step < 6; step++) {
    const response = await client.messages.create({
      model: "claude-haiku-5-5",
      max_tokens: 1024,
      system: SYSTEM,
      tools: toolDefinitions,
      messages,
    });

    messages.push({ role: "assistant", content: response.content });

    if (response.stop_reason !== "tool_use") {
      const reply = response.content
        .flatMap((b) => (b.type === "text" ? [b.text] : []))
        .join("\n");
      return { reply, toolCalls };
    }

    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const block of response.content) {
      if (block.type === "tool_use") {
        toolCalls.push(block.name);
        results.push({
          type: "tool_result",
          tool_use_id: block.id,
          content: runTool(block.name, block.input as Record<string, unknown>),
        });
      }
    }
    messages.push({ role: "user", content: results });
  }

  return { reply: "Sorry, I couldn't complete that request. A human will follow up.", toolCalls };
}