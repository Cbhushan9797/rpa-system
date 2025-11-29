// backend/utils/ollamaClient.js
import fetch from "node-fetch";

const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const MODEL = process.env.LLM_MODEL || "llama3.2:1b";

export async function LLM_CHAT(messages) {
  const response = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, messages, stream: false })
  });

  if (!response.ok) {
    console.error(await response.text());
    throw new Error("LLM Error");
  }

  const data = await response.json();
  return data.message?.content || "";
}
