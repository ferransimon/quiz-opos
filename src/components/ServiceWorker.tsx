"use client";

import { useEffect } from "react";

/** Registra el service worker (només en producció) perquè l'app funcioni sense connexió. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* sense SW l'app segueix funcionant online */
    });
  }, []);
  return null;
}
