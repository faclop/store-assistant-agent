import express from "express";
import rateLimit from "express-rate-limit";
import type Anthropic from "@anthropic-ai/sdk";
import { runAgent } from "./agent.js";

const app = express();
app.use(express.json({ limit: "50kb" }));
app.set("trust proxy", 1);
app.use("/chat", rateLimit({ windowMs: 60 * 60 * 1000, limit: 60 }));
app.use(express.static("public"));

app.post("/chat", async (req, res) => {
  const raw: unknown = req.body?.messages;
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 20) {
    res.status(400).json({ error: "Send between 1 and 20 messages" });
    return;
  }

  const messages: Anthropic.MessageParam[] = [];
  for (const m of raw) {
    const role = m?.role;
    const content = typeof m?.content === "string" ? m.content.trim() : "";
    if ((role !== "user" && role !== "assistant") || !content || content.length > 1000) {
      res.status(400).json({ error: "Invalid message" });
      return;
    }
    messages.push({ role, content });
  }
  if (messages[messages.length - 1].role !== "user") {
    res.status(400).json({ error: "The last message must come from the user" });
    return;
  }

  try {
    res.json(await runAgent(messages));
  } catch {
    res.status(500).json({ error: "Something went wrong" });
  }
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`http://localhost:${port}`));