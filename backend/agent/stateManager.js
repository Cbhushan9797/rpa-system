// backend/agent/stateManager.js

import { LLM_CHAT } from "../utils/ollamaClient.js";
import { classifyIntent } from "./router.js";
import { parseSearchTemplate } from "./templateParser.js";
import { detectInterruption } from "./interruptDetector.js";

export async function handleAgentReply({ session, userMessage, file }) {
  let action = null;

  // Clone session safely
  let s = { ...session };
  s.history = s.history || [];
  s.slots = s.slots || {};

  const msg = userMessage || "";
  const lower = msg.toLowerCase();

  // Valid states
  const VALID = [
    "IDLE",
    "ASKING_FOR_CSV",
    "ASKING_FOR_SEARCH_TEMPLATE",
    "WAITING_FOR_CONFIRMATION",
    "RUNNING",
    "CONFIRM_STOP",
    "CONFIRM_SWITCH"
  ];

  if (!VALID.includes(s.state)) s.state = "IDLE";

  // Save user message
  s.history.push({ role: "user", content: msg });



  // Smart LLM-based interruption detection
if (s.intent) {
  const interruption = await detectInterruption(msg, s.intent);

  console.log("🧠 interruption detected:", interruption);

  if (interruption === "STOP") {
    return {
      reply: "Okay, stopping the current process. What would you like to do next?",
      updatedSession: { intent: null, state: "IDLE", slots: {}, history: [] }
    };
  }

  if (interruption === "SWITCH") {
    s.state = "IDLE";
    s.intent = null;
    return {
      reply: "Sure, what would you like to switch to? (Part Creation, BOM, Search)",
      updatedSession: s
    };
  }
}


  // ============================================================
  // UNIVERSAL STOP HANDLER
  // ============================================================
  // if (["stop", "cancel", "quit", "wait"].includes(lower)) {
  //   s.lastState = s.state;
  //   s.state = "CONFIRM_STOP";
  //   return {
  //     reply: "Are you sure you want to stop the current process? (yes/no)",
  //     updatedSession: s
  //   };
  // }

  // if (s.state === "CONFIRM_STOP") {
  //   if (["yes", "y"].includes(lower)) {
  //     return {
  //       reply: "Stopped! What do you want to do next? (Part Creation, BOM Creation, Search)",
  //       updatedSession: { intent: null, state: "IDLE", slots: {}, history: [] }
  //     };
  //   }
  //   if (["no", "n"].includes(lower)) {
  //     s.state = s.lastState || "IDLE";
  //     return { reply: "Okay, continuing.", updatedSession: s };
  //   }
  //   return { reply: "Please reply yes or no.", updatedSession: s };
  // }

  // ============================================================
  // INTENT DETECTION — ONLY WHEN:
  // * state is IDLE
  // * message is NOT empty
  // * no file upload is happening
  // ============================================================
  if (s.state === "IDLE" && msg.trim() !== "" && !file) {
    const detected = await classifyIntent(msg);
    if (detected !== "NONE") s.intent = detected;
  }

  // ============================================================
  // NATURAL CHAT MODE
  // ============================================================
  if (!s.intent) {
    const ans = await LLM_CHAT([
      { role: "system", content: "You are a friendly assistant." },
      { role: "user", content: msg }
    ]);
    return { reply: ans, updatedSession: s };
  }

  const intent = s.intent;

  // ============================================================
  // PREVENT INTENT SWITCH DURING FILE UPLOAD
  // ============================================================
  if (msg.trim() !== "" && !file) {
    const newIntent = await classifyIntent(msg);

    if (newIntent !== "NONE" && newIntent !== intent && s.state !== "IDLE") {
      s.state = "CONFIRM_SWITCH";
      s.nextIntent = newIntent;

      return {
        reply: `You are doing ${intent}. Do you want to switch to ${newIntent}? (yes/no)`,
        updatedSession: s
      };
    }
  }

  // ============================================================
  // CONFIRM INTENT SWITCH
  // ============================================================
  if (s.state === "CONFIRM_SWITCH") {
    if (["yes", "y"].includes(lower)) {
      return {
        reply: `Switching to ${s.nextIntent}. Let's begin.`,
        updatedSession: {
          intent: s.nextIntent,
          state: "IDLE",
          slots: {},
          history: []
        }
      };
    }
    if (["no", "n"].includes(lower)) {
      s.state = "IDLE";
      return { reply: "Okay, continuing current process.", updatedSession: s };
    }
    return { reply: "Please reply yes or no.", updatedSession: s };
  }

  // ============================================================
  // INTENT FLOWS
  // ============================================================
  if (s.state === "IDLE") {
    if (intent === "PART_CREATION" || intent === "BOM_CREATION") {
      s.state = "ASKING_FOR_CSV";
      return {
        reply: `Please upload the CSV file for ${intent.replace("_", " ").toLowerCase()}.`,
        updatedSession: s
      };
    }

    if (intent === "SEARCH") {
      s.state = "ASKING_FOR_SEARCH_TEMPLATE";
      return {
        reply: `Please fill this search template:

ID:
Name:
Revision:
AliasId:
Type:

Note: ID or Name is mandatory.`,
        updatedSession: s
      };
    }
  }

  // ============================================================
  // CSV HANDLING (PART/BOM CREATION)
  // ============================================================
  if (s.state === "ASKING_FOR_CSV") {
    if (!file)
      return { reply: "No CSV detected. Please upload the file.", updatedSession: s };

    s.slots.csvPath = file.path;
    s.state = "WAITING_FOR_CONFIRMATION";

    return {
      reply: `Received: ${file.originalname}. Start ${intent}? (yes/no)`,
      updatedSession: s
    };
  }

  // ============================================================
  // SEARCH TEMPLATE HANDLING
  // ============================================================
  if (s.state === "ASKING_FOR_SEARCH_TEMPLATE") {
    const parsed = parseSearchTemplate(msg);

    if (!parsed.id && !parsed.name) {
      return { reply: "ID or Name is required. Please fill again.", updatedSession: s };
    }

    s.slots.searchParams = parsed;
    s.state = "WAITING_FOR_CONFIRMATION";

    return {
      reply: `Here are your details:

ID: ${parsed.id || "-"}
Name: ${parsed.name || "-"}
Revision: ${parsed.revision || "-"}
AliasId: ${parsed.aliasId || "-"}
Type: ${parsed.type || "-"}

Start search? (yes/no)`,
      updatedSession: s
    };
  }

  // ============================================================
  // CONFIRMATION
  // ============================================================
  if (s.state === "WAITING_FOR_CONFIRMATION") {
    if (["yes", "y"].includes(lower)) {
      s.state = "RUNNING";

      if (intent === "SEARCH") {
        action = {
          type: "runAutomation",
          intent,
          params: s.slots.searchParams
        };
      } else {
        action = {
          type: "runAutomation",
          intent,
          csvPath: s.slots.csvPath
        };
      }

      return { reply: "Starting automation...", updatedSession: s, action };
    }

    if (["no", "n"].includes(lower)) {
      s.state = "IDLE";
      return { reply: "Cancelled. What next?", updatedSession: s };
    }

    return { reply: "Please reply yes or no.", updatedSession: s };
  }

  // ============================================================
  // SAFEST FALLBACK
  // ============================================================
  return {
    reply: "Unknown state. Please continue.",
    updatedSession: s,
    action: null
  };
}
