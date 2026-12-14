# Store Assistant Agent

A customer support agent for an online store. It answers questions about product stock and order status by calling tools, never by guessing, and hands the conversation to a human when it can't help. Built with TypeScript and the Claude API.

**Live demo:** [add link after deploying]  
*(The free server may take a minute to wake up.)*

![Screenshot](docs/screenshot.png)

## What it does

- Checks product availability and price with a `search_products` tool
- Checks order status with a `get_order_status` tool, which requires **both** the order ID and the customer's email
- Escalates refunds, complaints and anything out of scope with an `escalate_to_human` tool
- Keeps the conversation context, so it can ask for a missing email and continue
- Shows which tools it used under each answer

## Try it

The demo uses fictional data:

- Products: ceramic mug, tea towel (out of stock), cotton tote bag, lavender candle
- Orders: `A1001` with `maria.gomez@example.com`, `A1002` with `john.carter@acme-events.com`

Some things to ask:

- "Do you have tea towels in stock?"
- "Where is my order A1001?" (it asks for the email first)
- "Where is my order A1001? My email is someone@else.com" (it does not reveal anything)
- "I want a refund for my mug" (it escalates to a human)

## How it works

1. The conversation and the tool definitions are sent to Claude.
2. If the model decides it needs data, it asks for a tool call.
3. The server runs the tool and sends the result back to the model.
4. The loop repeats until the model gives a final answer.

The model decides *when* to use a tool, but the server controls *what* each tool can do.

## Safety by design

- **Order privacy:** order data is only returned when the order ID and the email both match. A wrong email gets a generic "not found" answer.
- **No invented data:** the agent is instructed to report only what the tools return.
- **Step limit:** the agent loop stops after 6 steps, to avoid endless loops and unexpected costs.
- **Input validation:** at most 20 messages per request, 1000 characters each, with roles checked on the server.
- **Rate limiting** per visitor.
- The page renders messages as plain text, never as HTML.

## Tech stack

TypeScript, Node.js, Express, Claude API (`@anthropic-ai/sdk`).

## Getting started

```bash
git clone https://github.com/faclop/store-assistant-agent
cd store-assistant-agent
npm install
```

Create a `.env` file in the project root:

```
ANTHROPIC_API_KEY=your_key_here
```

Run the app:

```bash
npm run dev
```

Then open http://localhost:3000.

To test the agent from the terminal without the web interface:

```bash
npx tsx src/test-agent.ts "Do you have tea towels in stock?"
```

## Project structure

```
src/
  data.ts         Fictional products and orders
  tools.ts        Tool definitions and the code each tool runs
  agent.ts        The agent loop
  server.ts       Express server and /chat route
  test-agent.ts   Quick command-line test
public/
  index.html      Chat interface
```

## Evaluations

Automated evaluations are coming soon. They will check, with a fixed set of test conversations, that the agent uses the right tool, protects order data and escalates when it should.

## Current limitations

- Products and orders are fictional and live in memory (no database)
- No customer login: the email match is a demo of the principle, not full authentication
- Conversation history is kept only in the browser

## Roadmap

- Automated evaluations (tool choice, privacy and escalation)
- Connect to a real database
- Stream answers as they are generated