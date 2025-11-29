// creation/search/partCreation.mjs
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


console.log("=== DUMMY SEARCH SCRIPT ===");
console.log("Teamcenter URL:", config.teamcenter_url);
console.log("Browser:", config.browser);

// read env values given by backend
const params = {
  id: process.env.SEARCH_ID,
  name: process.env.SEARCH_NAME,
  revision: process.env.SEARCH_REVISION,
  aliasId: process.env.SEARCH_ALIASID,
  type: process.env.SEARCH_TYPE
};

console.log("PARAMETERS RECEIVED:", params);

// simulate work
await new Promise(r => setTimeout(r, 1500));

// generate fake screenshots
const ssDir = path.join(path.dirname(configPath), "screenshots");

// clear old
if (fs.existsSync(ssDir)) {
  fs.readdirSync(ssDir).forEach(f => fs.unlinkSync(path.join(ssDir, f)));
}

// create 3 fake images
for (let i = 1; i <= 3; i++) {
  fs.writeFileSync(path.join(ssDir, `result_${i}.png`), "FAKEPNGDATA");
}

console.log("Dummy SEARCH completed, screenshots created:", ssDir);
