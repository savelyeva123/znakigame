import fs from "fs";
import path from "path";
import type { Database, Session } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

function ensureDb(): Database {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const empty: Database = { sessions: {} };
    fs.writeFileSync(DB_FILE, JSON.stringify(empty, null, 2), "utf-8");
    return empty;
  }
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  return JSON.parse(raw) as Database;
}

function saveDb(db: Database): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
}

export function readDb(): Database {
  return ensureDb();
}

export function writeDb(db: Database): void {
  saveDb(db);
}

export function getSession(sessionId: string): Session | null {
  const db = readDb();
  return db.sessions[sessionId.toUpperCase()] ?? null;
}

export function updateSession(
  sessionId: string,
  updater: (session: Session) => Session
): Session | null {
  const db = readDb();
  const key = sessionId.toUpperCase();
  const session = db.sessions[key];
  if (!session) return null;
  db.sessions[key] = updater(session);
  saveDb(db);
  return db.sessions[key];
}

export function createSession(session: Session): Session {
  const db = readDb();
  db.sessions[session.id] = session;
  saveDb(db);
  return session;
}
