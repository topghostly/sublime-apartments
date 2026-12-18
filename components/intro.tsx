"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { MARK_PATHS } from "@/components/logo";

const SEEN_KEY = "sublime-intro";

/**
 * Runs before first paint (inline in the layout), so a returning visitor never sees
 * a flash of the intro and a first-time visitor never sees the page before it.
 */
export const introScript = `(function(){try{var d=document.documentElement;var seen=sessionStorage.getItem("${SEEN_KEY}");var calm=window.matchMedia("(prefers-reduced-motion: reduce)").matches;d.dataset.intro=seen||calm?"skip":"play"}catch(e){}})();`;

/**
 * Once-per-visit intro: the mark builds up roof by roof, the name rises in,
 * then the white curtain lifts off the page. Scrolling is locked until it ends.
 * The animation itself is CSS (globals.css), so it finishes even if JS is slow.
 */
export function Intro() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro !== "play") return;
    const finish = () => {
      root.dataset.intro = "done";
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
    };
    const el = ref.current;
    const onEnd = (e: AnimationEvent) => e.animationName === "intro-exit" && finish();
    el?.addEventListener("animationend", onEnd);
    const fallback = window.setTimeout(finish, 3200);
    return () => {
      el?.removeEventListener("animationend", onEnd);
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="intro fixed inset-0 z-[100] grid touch-none place-items-center bg-paper text-ink"
    >
      <div className="intro-stage flex flex-col items-center">
        <svg viewBox="0 0 140 198" fill="currentColor" className="intro-mark h-16 w-auto md:h-20">
          {MARK_PATHS.map((d, i) => (
            <path key={d} d={d} style={{ "--i": i } as CSSProperties} />
          ))}
        </svg>
        <div className="mt-6 overflow-hidden">
          <p className="intro-word text-[1.25rem] leading-tight tracking-[-0.01em] whitespace-nowrap md:text-[1.5rem]">
            <span className="font-medium">Sublime</span>{" "}
            <span className="font-light text-muted">Apartments</span>
          </p>
        </div>
      </div>
    </div>
  );
}
