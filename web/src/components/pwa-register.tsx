"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error: unknown) => {
      // PWA support is optional; a registration failure must never block ARTEX.
      console.warn("ARTEX service worker registration failed", error);
    });
  }, []);

  return null;
}
