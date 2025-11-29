// find latest output placeholder
// backend/utils/findLatestOutput.js
import fs from "fs";
import path from "path";

export async function findLatestDataRealFolder(baseFolder) {
  const entries = fs.readdirSync(baseFolder, { withFileTypes: true });

  const dataRealDirs = entries
    .filter((e) => e.isDirectory() && e.name.toLowerCase().startsWith("datareal_"))
    .map((e) => e.name)
    .sort(); // assuming lexical order matches numeric order

  if (!dataRealDirs.length) {
    throw new Error("No dataReal_xxxx folders found");
  }

  const latest = dataRealDirs[dataRealDirs.length - 1];
  return path.join(baseFolder, latest);
}
