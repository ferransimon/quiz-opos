"use client";

import { createStore, get, set, del } from "idb-keyval";
import { DEFAULT_SETTINGS, type Attempt, type SessionRecord, type Settings } from "./types";

// Tot es guarda al dispositiu (IndexedDB). No hi ha servidor ni comptes.
let store: ReturnType<typeof createStore> | null = null;
const db = () => (store ??= createStore("quiz-opos", "kv"));

export interface ExportData {
  version: 1;
  exportedAt: number;
  attempts: Attempt[];
  sessions: SessionRecord[];
  flagged: string[];
  settings: Settings;
}

export const loadAttempts = async () => (await get<Attempt[]>("attempts", db())) ?? [];
export const loadSessions = async () => (await get<SessionRecord[]>("sessions", db())) ?? [];
export const loadFlagged = async () => (await get<string[]>("flagged", db())) ?? [];
export const loadSettings = async (): Promise<Settings> => ({
  ...DEFAULT_SETTINGS,
  ...((await get<Partial<Settings>>("settings", db())) ?? {}),
});

export async function saveSession(attempts: Attempt[], session: SessionRecord) {
  const [a, s] = await Promise.all([loadAttempts(), loadSessions()]);
  await Promise.all([set("attempts", [...a, ...attempts], db()), set("sessions", [...s, session], db())]);
}

export const saveSettings = (s: Settings) => set("settings", s, db());
export const saveFlagged = (ids: string[]) => set("flagged", ids, db());

export async function exportAll(): Promise<ExportData> {
  const [attempts, sessions, flagged, settings] = await Promise.all([
    loadAttempts(), loadSessions(), loadFlagged(), loadSettings(),
  ]);
  return { version: 1, exportedAt: Date.now(), attempts, sessions, flagged, settings };
}

export function parseImport(json: string): ExportData {
  const d = JSON.parse(json) as Partial<ExportData>;
  if (d.version !== 1 || !Array.isArray(d.attempts) || !Array.isArray(d.sessions)) {
    throw new Error("Fitxer no vàlid");
  }
  return d as ExportData;
}

export async function importAll(d: ExportData) {
  await Promise.all([
    set("attempts", d.attempts, db()),
    set("sessions", d.sessions, db()),
    set("flagged", d.flagged ?? [], db()),
    set("settings", { ...DEFAULT_SETTINGS, ...d.settings }, db()),
  ]);
}

export async function clearAll() {
  await Promise.all(["attempts", "sessions", "flagged", "settings"].map((k) => del(k, db())));
}
