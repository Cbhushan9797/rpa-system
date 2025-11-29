// backend/tools/runSearch.js
import { spawn } from "child_process";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { zipFolder } from "../utils/zipUtils.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runSearch({ params, outputDir }) {
  const scriptPath = path.join(__dirname, "..", "..", "creation", "search", "partCreation.mjs");

  // pass env variables
  const env = {
    ...process.env,
    SEARCH_ID: params.id || "",
    SEARCH_NAME: params.name || "",
    SEARCH_REVISION: params.revision || "",
    SEARCH_ALIASID: params.aliasId || "",
    SEARCH_TYPE: params.type || ""
  };

  // run the Playwright script
  await runNodeScript(scriptPath, env);

  // screenshots folder
  const screenshotsFolder = path.join(__dirname, "..", "..", "creation", "search", "screenshots");

  // check if folder exists
  if (!fs.existsSync(screenshotsFolder)) {
    return {
      type: "SEARCH",
      message: "Search completed, but no screenshots folder found.",
      zipUrl: null
    };
  }

  // check for files inside folder
  const files = fs.readdirSync(screenshotsFolder).filter(f => !f.startsWith("."));

  if (files.length === 0) {
    return {
      type: "SEARCH",
      message: "Search finished, but there were no results (empty screenshots folder).",
      zipUrl: null
    };
  }

  // create ZIP
  const zipName = `searchResult_${Date.now()}.zip`;
  const zipPath = path.join(outputDir, zipName);

  await zipFolder(screenshotsFolder, zipPath);

  return {
    type: "SEARCH",
    message: "Search completed successfully.",
    zipUrl: `/output/${zipName}`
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
