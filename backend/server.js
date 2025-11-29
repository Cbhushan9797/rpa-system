// backend/server.js


import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

import { runPartCreation } from "./tools/runPartCreation.js";
import { runBomCreation } from "./tools/runBomCreation.js";
import { runSearch } from "./tools/runSearch.js";

import { handleAgentReply } from "./agent/stateManager.js";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ---------------------
// UPLOAD DIRECTORY
// ---------------------
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({ dest: uploadDir });

// ---------------------
// OUTPUT DIRECTORY
// ---------------------
const outputDir = path.join(__dirname, "output");
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

app.use("/output", express.static(outputDir));

// ---------------------
// MEMORY SESSION STORE
// ---------------------
const sessions = new Map();

function getSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      intent: null,
      state: "IDLE",
      slots: {},
      history: []
    });
  }
  return sessions.get(sessionId);
}

// -----------------------------------------------------------
// UNIVERSAL AUTOMATION EXECUTION WRAPPER
// -----------------------------------------------------------
// Unified automation executor
async function runAutomation(action) {
  if (action.intent === "PART_CREATION") {
    return await runPartCreation({ csvPath: action.csvPath });
  }

  if (action.intent === "BOM_CREATION") {
    return await runBomCreation({ csvPath: action.csvPath });
  }

  if (action.intent === "SEARCH") {
    return await runSearch({ params: action.params, outputDir });
  }

  return { message: "Unknown automation type." };
}


// -----------------------------------------------------------
// MAIN CHAT ENDPOINT
// -----------------------------------------------------------
app.post("/chat", upload.single("file"), async (req, res) => {
  try {
    console.log("Incoming /chat request");
    console.log("BODY:", req.body);
    console.log("FILE:", req.file);

    const userMessage = (req.body?.message || "").trim();

    // ---------------------------
    // RESTORE SESSION SAFELY
    // ---------------------------
    let session = {};
    try {
      session = req.body?.session
        ? JSON.parse(req.body.session)
        : { intent: null, state: "IDLE", slots: {}, history: [] };
    } catch (err) {
      console.log("❌ SESSION PARSE ERROR:", err);
      session = { intent: null, state: "IDLE", slots: {}, history: [] };
    }

    // ---------------------------
    // CALL AGENT STATE MANAGER
    // ---------------------------
    const { reply, updatedSession, action } = await handleAgentReply({
      session,
      userMessage,
      file: req.file || null
    });

    let automationResult = null;

    // ---------------------------
    // RUN AUTOMATION IF REQUIRED
    // ---------------------------
    if (action?.type === "runAutomation") {
      automationResult = await runAutomation(action);
    }

   return res.json({
  reply: reply || "Something went wrong, please continue.",
  updatedSession: updatedSession || session,
  automationResult: automationResult || null
});


  } catch (err) {
    console.error("Error in /chat:", err);
    return res.status(500).json({ error: err.message });
  }
});

// -----------------------------------------------------------
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// -----------------------------------------------------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

