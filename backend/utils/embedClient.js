import "dotenv/config";
import fetch from "node-fetch";

const OLLAMA_URL = process.env.OLLAMA_URL;
const EMBED_MODEL = process.env.EMBED_MODEL;

if (!OLLAMA_URL) {
  console.error("❌ ERROR: OLLAMA_URL is missing. Check your .env");
  throw new Error("Missing OLLAMA_URL");
}

export async function getEmbedding(text) {
  try {
    const res = await fetch(`${OLLAMA_URL}/api/embeddings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: EMBED_MODEL, input: text })
    });

    if (!res.ok) {
      console.error("❌ Embedding API error:", await res.text());
      return null;
    }

    const data = await res.json();

    if (!data.embedding || !Array.isArray(data.embedding)) {
      console.error("❌ Invalid embedding format:", data);
      return null;
    }

    return data.embedding;
  } catch (err) {
    console.error("❌ getEmbedding() failed:", err);
    return null;
  }
}
