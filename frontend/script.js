const chatEl = document.getElementById("chat");
const messageEl = document.getElementById("message");
const fileInputEl = document.getElementById("fileInput");
const sendBtn = document.getElementById("sendBtn");

const BACKEND_URL = "http://localhost:5000";

// GLOBAL SESSION OBJECT
let session = {
  intent: null,
  state: "IDLE",
  slots: {},
  history: []
};

sendBtn.addEventListener("click", (e) => sendMessage(e));

messageEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage(e);
  }
});

function appendMessage(role, text, extraHtml = "") {
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.innerHTML = `<div class="bubble">${text.replace(/\n/g, "<br/>")}${extraHtml}</div>`;
  chatEl.appendChild(div);
  chatEl.scrollTop = chatEl.scrollHeight;
}

async function sendMessage(event) {
  if (event) event.preventDefault();   // ✔ FIXED CRASH

  const text = messageEl.value.trim();
  const file = fileInputEl.files[0] || null;

  if (!text && !file) return; // ✔ allow either one

  if (text) appendMessage("user", text);
  if (file) appendMessage("user", `(Uploaded file: ${file.name})`);

  messageEl.value = "";

  const formData = new FormData();
  formData.append("message", text);
  formData.append("session", JSON.stringify(session));

  if (file) formData.append("file", file);

  try {
    const res = await fetch(`${BACKEND_URL}/chat`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    session = data.updatedSession || session;

    let extra = "";
    if (data.automationResult?.zipUrl) {
      const url = `${BACKEND_URL}${data.automationResult.zipUrl}`;
      extra = `<br/><a href="${url}" target="_blank">DOWNLOAD RESULT</a>`;
    }

    appendMessage("bot", data.reply || "", extra);

  } catch (err) {
    console.error(err);
    appendMessage("bot", "Error talking to server.");
  } finally {
    fileInputEl.value = "";
  }
}
