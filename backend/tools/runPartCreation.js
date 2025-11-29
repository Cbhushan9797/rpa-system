// runPartCreation placeholder
// backend/tools/runPartCreation.js
import { spawn } from "child_process";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { zipFolder } from "../utils/zipUtils.js";
import { findLatestDataRealFolder } from "../utils/findLatestOutput.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runPartCreation({ csvPath, outputDir }) {
  const scriptPath = path.join(__dirname, "..", "..", "creation", "partCreation", "demo.mjs");

  // Pass CSV path to your Playwright script via env or args
  const env = {
    ...process.env,
    INPUT_CSV: csvPath
  };

  await runNodeScript(scriptPath, env);

  // find latest dataReal_xxxx folder under creation/partCreation
  const baseFolder = path.join(__dirname, "..", "..", "creation", "partCreation");
  const latestFolder = await findLatestDataRealFolder(baseFolder);

  // zip the latest folder
  const zipName = `partCreation_${Date.now()}.zip`;
  const zipPath = path.join(outputDir, zipName);
  await zipFolder(latestFolder, zipPath);

  // you could also read and parse report_summary.json to show stats
  let summary = null;
  const summaryPath = path.join(latestFolder, "report_summary.json");
  if (fs.existsSync(summaryPath)) {
    summary = JSON.parse(fs.readFileSync(summaryPath, "utf-8"));
  }

  return {
    type: "PART_CREATION",
    zipUrl: `/output/${zipName}`,
    summary
  };
}

function runNodeScript(scriptPath, env) {
  return new Promise((resolve, reject) => {
    const child = spawn("node", [scriptPath], {
      env,
      stdio: "inherit"
    });

    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Script exited with code ${code}`));
    });
  });
}
