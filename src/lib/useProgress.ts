"use client";

import { useCallback, useEffect, useState } from "react";
import { DEFAULT_SETTINGS, type Attempt, type SessionRecord, type Settings } from "./types";
import { loadAttempts, loadSessions, loadSettings, saveSettings } from "./storage";

/** Carrega el progrés guardat al dispositiu. `ready` és false fins que IndexedDB respon. */
export function useProgress() {
  const [ready, setReady] = useState(false);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);

  const reload = useCallback(async () => {
    const [a, s, st] = await Promise.all([loadAttempts(), loadSessions(), loadSettings()]);
    setAttempts(a);
    setSessions(s);
    setSettingsState(st);
    setReady(true);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- càrrega inicial des d'IndexedDB
    void reload();
  }, [reload]);

  const updateSettings = useCallback(async (next: Settings) => {
    setSettingsState(next);
    await saveSettings(next);
  }, []);

  return { ready, attempts, sessions, settings, reload, updateSettings };
}
