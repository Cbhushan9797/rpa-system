import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getEmbedding } from "../utils/embedClient.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const INTENTS = {
  PART_CREATION: `
    User wants to create manufacturing parts using a CSV file.
    This is item creation automation.
    Not related to HTML or UI parts.
  `,
  BOM_CREATION: `
    User wants to create Bill of Materials using a CSV file.
    Not related to text ordering or layout.
  `,
  SEARCH: `
    User wants to search for parts by ID or Name.
    Related to item lookup automation.
  `,
  NONE: `
    General chat, not related to automation.
    Includes HTML, CSS, UI, coding questions.
  `
};

async function saveEmbeddings() {
  const outputPath = path.join(__dirname, "../embeddings/intents.json");

  const result = {};

  for (const intent of Object.keys(INTENTS)) {
    console.log(`Generating embedding for: ${intent}`);

    const emb = await getEmbedding(INTENTS[intent]);

    if (!emb) {
      console.error(`❌ Failed to generate embedding for ${intent}`);
      result[intent] = [];
    } else {
      result[intent] = emb;
    }
  }

  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
  console.log(`✔ Embeddings saved to intents.json`);
}

saveEmbeddings();
