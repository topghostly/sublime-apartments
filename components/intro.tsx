"use client";

import { useEffect, useRef } from "react";
import { Logo } from "@/components/logo";

// One per logo, so a visitor who saw the last logo's intro still sees the new one.
const SEEN_KEY = `sublime-intro-${Logo.name}`;

const script = `(function(){try{var d=document.documentElement;var seen=sessionStorage.getItem("${SEEN_KEY}");var calm=window.matchMedia("(prefers-reduced-motion: reduce)").matches;d.dataset.intro=seen||calm?"skip":"play"}catch(e){}})();`;

/**
 * Runs before first paint (inline in the layout), so a returning visitor never sees
 * a flash of the intro and a first-time visitor never sees the page before it.
 * It only has work to do in the page the server sends. If React ever draws it again in the
 * browser it is plain text, because React warns about scripts it can't run.
 */
export function IntroScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}

/**
 * Once-per-visit intro: the logo builds itself (Logo.Intro), then the white curtain lifts off
 * the page. Scrolling is locked until it ends.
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
    const fallback = window.setTimeout(finish, 3600);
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
        <Logo.Intro />
      </div>
    </div>
  );
}
