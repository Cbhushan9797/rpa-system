import { LLM_CHAT } from "../utils/ollamaClient.js";

export async function detectInterruption(message, currentIntent) {
  const prompt = `
You are an RPA assistant's interruption detector.

Your job: Determine whether the user is trying to INTERRUPT or STOP or SWITCH the current workflow.

Current workflow intent: ${currentIntent}

User says: "${message}"

Respond with ONLY one word:

- "STOP" → User wants to stop or cancel the current process.
- "SWITCH" → User wants to change to a different intent or different automation.
- "CONTINUE" → User is not stopping anything; continue current flow.
  `;

  const result = await LLM_CHAT([{ role: "system", content: prompt }]);

  return result.trim().toUpperCase();
}
