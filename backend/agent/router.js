// backend/agent/router.js
import { LLM_CHAT } from "../utils/ollamaClient.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getEmbedding } from "../utils/embedClient.js";
import { cosineSimilarity } from "../utils/similarity.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const intentEmbeddingPath = path.join(__dirname, "../embeddings/intents.json");

// Load embeddings once at startup
const INTENT_EMBEDDINGS = JSON.parse(fs.readFileSync(intentEmbeddingPath));

// --------------------------------------
// 1. Hard rule keyword detection
// --------------------------------------
function keywordIntent(msg) {
  msg = msg.toLowerCase();

  if (msg.includes("part") && msg.includes("create")) return "PART_CREATION";
  if (msg.includes("create part")) return "PART_CREATION";
  if (msg.includes("part creation")) return "PART_CREATION";

  if (msg.includes("bom") && msg.includes("create")) return "BOM_CREATION";
  if (msg.includes("bom creation")) return "BOM_CREATION";

  if (msg.includes("search") || msg.includes("find") || msg.includes("lookup"))
    return "SEARCH";

  return null;
}

// --------------------------------------
// 2. Ignore chatter / fillers
// --------------------------------------
const IGNORE = [
  "hi", "hello", "hey", "how are you", "good morning", "good evening",
  "ok", "okay", "fine", "hmm", "nice", "thanks", "thank you",
  "cool", "bro", "wait", "stop", "cancel", "continue"
];



//3. Embedding-based classification
async function embeddingIntent(msg) {
  const userVector = await getEmbedding(msg);

  let bestIntent = "NONE";
  let bestScore = -1;

  for (const intent in INTENT_EMBEDDINGS) {
    const score = cosineSimilarity(userVector, INTENT_EMBEDDINGS[intent]);

    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent;
    }
  }

  // Prevent false triggers
  if (bestScore < 0.60) return "NONE";

  return bestIntent;
}



// --------------------------------------
//4. Llama inference-based classification
// --------------------------------------
async function llamaIntent(msg) {
  const systemPrompt = `
You are an intent classifier for an RPA assistant.

VALID INTENTS:
- PART_CREATION
- BOM_CREATION
- SEARCH
- NONE

RULES:
- ONLY return the intent name.
- No explanation.
- If user message does NOT clearly indicate automation, return "NONE".
  `;

  const reply = await LLM_CHAT([
    { role: "system", content: systemPrompt },
    { role: "user", content: msg }
  ]);

  const clean = reply.trim().toUpperCase();

  if (["PART_CREATION", "BOM_CREATION", "SEARCH", "NONE"].includes(clean))
    return clean;

  return "NONE";
}

// --------------------------------------
// 4. Final Intent Classifier
// --------------------------------------
export async function classifyIntent(message) {
  const msg = message.toLowerCase().trim();

  // Ignore casual messages
  if (IGNORE.includes(msg)) return "NONE";

  // Hard rule detection
  const hard = keywordIntent(msg);
  if (hard) return hard;

  // Embedding-based detection (semantic)
  const embedIntent = await embeddingIntent(msg);
  if (embedIntent !== "NONE") return embedIntent;

  // LLM-based detection
  const soft = await llamaIntent(msg);
  return soft;
}
