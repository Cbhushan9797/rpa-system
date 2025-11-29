// zip utils placeholder
// backend/utils/zipUtils.js
import fs from "fs";
import archiver from "archiver";

export function zipFolder(sourceFolder, outPath) {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outPath);
    const archive = archiver("zip", { zlib: { level: 9 } });

    output.on("close", () => resolve());
    archive.on("error", (err) => reject(err));

    archive.pipe(output);
    archive.directory(sourceFolder, false);
    archive.finalize();
  });
}
