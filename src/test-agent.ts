import { runAgent } from "./agent.js";

const question = process.argv[2] ?? "Do you have tea towels in stock?";
const { reply, toolCalls } = await runAgent([{ role: "user", content: question }]);

console.log("Tools used:", toolCalls.join(", ") || "none");
console.log(reply);