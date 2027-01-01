"use client";

import { useSyncExternalStore } from "react";

// Videos start by themselves only when that is welcome: not when the visitor asked for less
// movement, and not when their phone is saving data. They can still press play.

const CALM = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const calm = window.matchMedia(CALM);
  calm.addEventListener("change", onChange);
  return () => calm.removeEventListener("change", onChange);
}

const allowed = () => {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  return (
    !window.matchMedia(CALM).matches && !connection?.saveData && !/2g/.test(connection?.effectiveType ?? "")
  );
};

/** False on the server and for visitors who should press play themselves. */
export const useAutoplay = () => useSyncExternalStore(subscribe, allowed, () => false);
