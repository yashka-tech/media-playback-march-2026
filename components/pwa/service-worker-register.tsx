"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          // registerSW with immediate: true — activates the SW immediately
          // without waiting for existing clients to close
          registration.update();

          if (registration.waiting) {
            registration.waiting.postMessage({ type: "SKIP_WAITING" });
          }

          navigator.serviceWorker.addEventListener(
            "controllerchange",
            () => {
              // SW has taken control immediately
              console.log("[PWA] Service Worker activated immediately.");
            }
          );

          console.log("[PWA] Service Worker registered:", registration.scope);
        })
        .catch((err) => {
          console.error("[PWA] Service Worker registration failed:", err);
        });
    }
  }, []);

  return null;
}
