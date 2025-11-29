// creation/partCreation/demo.mjs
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


console.log("=== DUMMY PART CREATION SCRIPT ===");
console.log("Teamcenter URL:", config.teamcenter_url);
console.log("Browser:", config.browser);

// ===== CSV PATH LOGIC =====
let csvFromBackend = process.env.INPUT_CSV;
let csvFromConfig = path.join(path.dirname(configPath), config.defaultCsv);

console.log("CSV from backend:", csvFromBackend);
console.log("CSV from config:", csvFromConfig);

// If backend did not give CSV → fallback to config
const finalCsvPath = csvFromBackend || csvFromConfig;
console.log("FINAL CSV USED:", finalCsvPath);

// === SIMULATE AUTOMATION ===
await new Promise(r => setTimeout(r, 2000));

// === GENERATE FAKE OUTPUT ===
const baseDir = path.join(path.dirname(configPath));
let count = 1;

while (fs.existsSync(path.join(baseDir, `dataReal_${count}`))) count++;

const outDir = path.join(baseDir, `dataReal_${count}`);
fs.mkdirSync(outDir, { recursive: true });

// fake error folder
fs.mkdirSync(path.join(outDir, "error"), { recursive: true });

// write dummy reports
fs.writeFileSync(path.join(outDir, "report_success.csv"), "part,status\nP1234,Created");
fs.writeFileSync(path.join(outDir, "report_failed.csv"), "part,error\nP1001,Missing data");
fs.writeFileSync(path.join(outDir, "report_summary.csv"), "total,success,failed\n2,1,1");
fs.writeFileSync(
  path.join(outDir, "report_summary.json"),
  JSON.stringify({
    total: 2,
    success: 1,
    failed: 1,
    message: "Dummy part creation successful"
  }, null, 2)
);

// dummy screenshot
fs.writeFileSync(path.join(outDir, "error", "dummy_error.png"), "FAKEPNG");

console.log("Dummy PART CREATION completed.");
console.log("Output folder:", outDir);
