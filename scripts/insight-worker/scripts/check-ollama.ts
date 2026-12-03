import { checkOllama } from "../src/ollama.js";

const baseUrl = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
const result = await checkOllama(baseUrl);
if (!result.ok) {
  console.error(`Ollama DOWN at ${baseUrl}: ${result.error}`);
  process.exit(1);
}
console.log(`Ollama OK at ${baseUrl}`);
console.log(`Models: ${result.models.join(", ") || "(none)"}`);
