// runBomCreation placeholder
// backend/tools/runBomCreation.js
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runBomCreation({ csvPath, outputDir }) {
  const scriptPath = path.join(__dirname, "..", "..", "creation", "BomCreation", "sample3.mjs");

  const env = {
    ...process.env,
    INPUT_CSV: csvPath
  };

  await runNodeScript(scriptPath, env);

  // for now we just return success message
  return {
    type: "BOM_CREATION",
    message: "BOM creation script completed successfully."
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
