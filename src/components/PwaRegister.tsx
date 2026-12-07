"use client";

import { useEffect } from "react";

const FORCE_DEV_PWA = process.env.NEXT_PUBLIC_PWA_DEV === "true";

async function clearStalePwaCaches() {
  if (typeof caches === "undefined") return;
  const keys = await caches.keys();
  await Promise.all(keys.map((key) => caches.delete(key)));
}

export default function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    const shouldRegister = process.env.NODE_ENV === "production" || FORCE_DEV_PWA;

    if (!shouldRegister) {
      // Development must never serve a cached HTML document. Old cached HTML is
      // the usual cause of "server rendered text didn't match the client".
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        Promise.all(registrations.map((registration) => registration.unregister())).then(() => {
          clearStalePwaCaches();
        });
      });
      return;
    }

    const register = () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => registration.update())
        .catch((err) => {
          console.error("SW registration failed:", err);
        });
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register);

    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
