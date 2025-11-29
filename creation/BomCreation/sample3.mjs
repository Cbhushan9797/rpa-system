// creation/BomCreation/sample3.mjs
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ALWAYS USE THIS
const configPath = path.join(__dirname, "config.json");

if (!fs.existsSync(configPath)) {
  console.error("Config file not found:", configPath);
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));


console.log("=== DUMMY BOM CREATION SCRIPT ===");
console.log("Teamcenter URL:", config.teamcenter_url);
console.log("Browser:", config.browser);

const csvFromBackend = process.env.INPUT_CSV;
const csvFromConfig = path.join(path.dirname(configPath), config.defaultCsv);
const finalCsvPath = csvFromBackend || csvFromConfig;

console.log("CSV used:", finalCsvPath);

// simulate work
await new Promise(r => setTimeout(r, 1500));

console.log("Dummy BOM Creation SUCCESS!");
