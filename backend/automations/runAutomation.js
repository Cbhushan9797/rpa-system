// backend/automations/runAutomation.js

import { runPartCreation } from "../tools/runPartCreation.js";
import { runBomCreation } from "../tools/runBomCreation.js";
import { runSearch } from "../tools/runSearch.js";

export async function runAutomation(action) {
  const { intent } = action;

  if (intent === "PART_CREATION") {
    return await runPartCreation({
      csvPath: action.csvPath,
      outputDir: "uploads"
    });
  }

  if (intent === "BOM_CREATION") {
    return await runBomCreation({
      csvPath: action.csvPath,
      outputDir: "uploads"
    });
  }

  if (intent === "SEARCH") {
    return await runSearch({
      params: action.params,
      outputDir: "uploads"
    });
  }

  return {
    message: "Unknown automation type"
  };
}
