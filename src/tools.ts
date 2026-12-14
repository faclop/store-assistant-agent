import type Anthropic from "@anthropic-ai/sdk";
import { products, orders } from "./data.js";

export const toolDefinitions: Anthropic.Tool[] = [
  {
    name: "search_products",
    description:
      "Search the product catalog. Returns matching products with price and units in stock. " +
      "Use a short singular keyword such as 'mug' or 'candle'.",
    input_schema: {
      type: "object",
      properties: { query: { type: "string", description: "Product keyword" } },
      required: ["query"],
    },
  },
  {
    name: "get_order_status",
    description:
      "Get the status of an order. Requires BOTH the order ID and the email used for the order.",
    input_schema: {
      type: "object",
      properties: {
        order_id: { type: "string" },
        customer_email: { type: "string" },
      },
      required: ["order_id", "customer_email"],
    },
  },
  {
    name: "escalate_to_human",
    description:
      "Hand the conversation to a human agent. Use it for refunds, complaints or anything outside stock and order status.",
    input_schema: {
      type: "object",
      properties: { reason: { type: "string" } },
      required: ["reason"],
    },
  },
];

export function runTool(name: string, input: Record<string, unknown>): string {
  switch (name) {
    case "search_products": {
      const q = String(input.query ?? "").toLowerCase();
      const found = products.filter(
        (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase() === q,
      );
      return JSON.stringify(found);
    }
    case "get_order_status": {
      const id = String(input.order_id ?? "").toUpperCase();
      const email = String(input.customer_email ?? "").toLowerCase();
      const order = orders.find(
        (o) => o.id === id && o.customer_email.toLowerCase() === email,
      );
      return JSON.stringify(order ?? { error: "No order found with that ID and email." });
    }
    case "escalate_to_human":
      return JSON.stringify({
        ticket: `T-${Date.now()}`,
        message: "A human agent will contact the customer.",
      });
    default:
      return JSON.stringify({ error: `Unknown tool: ${name}` });
  }
}