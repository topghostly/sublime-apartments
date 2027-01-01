"use client";

import { useEffect, useRef, useState } from "react";
import { FadeImage } from "@/components/ui/fade-image";
import type { Clip } from "@/content/videos";
import { PlayButton } from "./play-button";
import { useAutoplay } from "./use-autoplay";
import { useOnScreen } from "./use-on-screen";

/**
 * A short silent video that fills its frame like a photo. Nothing is downloaded until it is
 * close to the screen, and it only runs while it can be seen. The parent sets the shape and
 * needs `relative overflow-hidden`.
 */
export function ClipVideo({
  clip,
  sizes,
  priority = false,
  className = "",
}: {
  clip: Clip;
  sizes: string;
  /** Load the first frame straight away: for a video at the top of a page. */
  priority?: boolean;
  /** Added to both the video and its first frame, such as an object-position. */
  className?: string;
}) {
  const auto = useAutoplay();
  const ref = useRef<HTMLVideoElement>(null);
  const { near, seen } = useOnScreen(ref, 0.3);
  /** What the visitor pressed, which beats starting by itself. */
  const [choice, setChoice] = useState<"play" | "stop" | null>(null);
  const [started, setStarted] = useState(false);
  const on = choice ? choice === "play" : auto;

  const load = on && near;
  useEffect(() => {
    const el = ref.current;
    if (!el || !load) return;
    if (seen) el.play().catch(() => setChoice("stop"));
    else el.pause();
    return () => el.pause();
  }, [load, seen]);

  return (
    <>
      <FadeImage
        src={clip.poster}
        alt={clip.alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${className}`}
      />
      <video
        ref={ref}
        src={load || started ? clip.src : undefined}
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setStarted(true)}
        className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${started ? "opacity-100" : "opacity-0"} ${className}`}
      />
      <PlayButton playing={on} onClick={() => setChoice(on ? "stop" : "play")} what={clip.alt} />
    </>
  );
}
