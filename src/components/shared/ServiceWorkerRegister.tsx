"use client";

import { useEffect } from "react";

/**
 * Registers the offline service worker (public/sw.js) in production builds.
 * The worker caches both pages and their files, and replaces its cache when a
 * new deployment is detected on the next online visit.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;

    const register = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((registration) => registration.update().catch(() => {}))
        .catch(() => {
          /* offline support is optional; the site still works without it */
        });
    };

    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
    }
    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
