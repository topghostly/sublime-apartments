"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Whether something is close to the screen (time to download its video; stays true) and
 * whether enough of it can be seen (time to play). `part` is how much counts, from 0 to 1.
 */
export function useOnScreen(ref: RefObject<HTMLElement | null>, part: number) {
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const close = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), {
      rootMargin: "300px",
    });
    const inView = new IntersectionObserver(([e]) => setSeen(e.intersectionRatio >= part), {
      threshold: [0, part],
    });
    close.observe(el);
    inView.observe(el);
    return () => {
      close.disconnect();
      inView.disconnect();
    };
  }, [ref, part]);

  return { near, seen };
}
