import { safeLocalGet, safeLocalSet } from "../utils/safeStorage";

const CHAT_STORAGE_KEY = "pb_chat_sessions";

function readSessions() {
  try {
    return JSON.parse(safeLocalGet(CHAT_STORAGE_KEY, "{}") || "{}");
  } catch {
    return {};
  }
}

function writeSessions(sessions) {
  safeLocalSet(CHAT_STORAGE_KEY, JSON.stringify(sessions));
}

function makeId() {
  return `session_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function sortSessionsByUpdatedAt(sessions) {
  return Object.values(sessions).sort(
    (a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
  );
}

export async function createSession(title = "New Chat") {
  const sessions = readSessions();
  const id = makeId();
  const timestamp = new Date().toISOString();

  sessions[id] = {
    id,
    title,
    createdAt: timestamp,
    updatedAt: timestamp,
    messages: [],
  };

  writeSessions(sessions);
  return { data: { id, title } };
}

export async function getSessions() {
  return { data: sortSessionsByUpdatedAt(readSessions()) };
}

export async function getMessages(sessionId) {
  const sessions = readSessions();
  return { data: [...(sessions[sessionId]?.messages || [])] };
}

export async function saveUserMessage(sessionId, content) {
  const sessions = readSessions();
  const timestamp = new Date().toISOString();
  const message = {
    id: Date.now(),
    role: "user",
    content,
    timestamp,
  };

  if (sessions[sessionId]) {
    sessions[sessionId].messages.push(message);
    sessions[sessionId].updatedAt = timestamp;
    writeSessions(sessions);
  }

  return { data: message };
}

export async function saveBotMessage(sessionId, content) {
  const sessions = readSessions();
  const timestamp = new Date().toISOString();
  const message = {
    id: Date.now() + 1,
    role: "bot",
    content,
    timestamp,
  };

  if (sessions[sessionId]) {
    sessions[sessionId].messages.push(message);
    sessions[sessionId].updatedAt = timestamp;

    if (sessions[sessionId].title === "New Chat") {
      const firstWords = content.replace(/```[\s\S]*?```/g, "").trim().slice(0, 40);
      if (firstWords) {
        sessions[sessionId].title = `${firstWords}...`;
      }
    }

    writeSessions(sessions);
  }

  return { data: message };
}

export async function deleteSession(sessionId) {
  const sessions = readSessions();
  delete sessions[sessionId];
  writeSessions(sessions);
  return { data: { success: true } };
}
