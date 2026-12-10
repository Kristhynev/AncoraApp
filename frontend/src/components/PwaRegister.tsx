"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const workerUrl = new URL(`${import.meta.env.BASE_URL}sw.js`, window.location.origin);
    void navigator.serviceWorker.register(workerUrl).catch((error: unknown) => {
      console.error("Falha ao registrar service worker", error);
    });
  }, []);

  return null;
}
