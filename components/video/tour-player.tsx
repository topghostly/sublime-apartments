"use client";

import { useEffect, useRef, useState } from "react";
import { FadeImage } from "@/components/ui/fade-image";
import type { Tour } from "@/content/videos";
import { PlayButton } from "./play-button";

const roomAt = (tour: Tour, t: number) => {
  // A hair early counts, so jumping to a room never lands on the last frame of the one before.
  const next = tour.rooms.findIndex((r) => r.from > t + 0.05);
  return (next === -1 ? tour.rooms.length : next) - 1;
};

/**
 * An upright video of an apartment that plays like a WhatsApp status: one bar for each room
 * along the top, the room's name at the bottom. Tap the right side for the next room, the left
 * side to go back. The parent decides when it runs.
 */
export function TourPlayer({
  tour,
  name,
  sizes,
  load,
  playing,
  onToggle,
  onRoom,
  jump,
  className = "aspect-[9/16]",
}: {
  tour: Tour;
  /** The apartment's name, for screen readers. */
  name: string;
  sizes: string;
  /** Download the video. Once true, going back to false changes nothing. */
  load: boolean;
  playing: boolean;
  /** The play or stop button, or a tap that should also start the video. */
  onToggle: (play: boolean) => void;
  onRoom?: (room: number) => void;
  /** Go to a room. A new object each time, so the same room can be picked twice. */
  jump?: { room: number } | null;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const bars = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  const [started, setStarted] = useState(false);
  // Once downloaded it stays: taking the address away would not stop a video that is running.
  const [loaded, setLoaded] = useState(load);
  if (load && !loaded) setLoaded(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || !loaded) return;
    if (playing) el.play().catch(() => {});
    else el.pause();
    // Next.js keeps the last page in the background: a video there must not keep running.
    return () => el.pause();
  }, [loaded, playing]);

  const go = (to: number) => {
    const el = ref.current;
    if (!el) return;
    const target = Math.min(Math.max(to, 0), tour.rooms.length - 1);
    el.currentTime = tour.rooms[target].from + 0.02;
  };

  useEffect(() => {
    if (jump) go(jump.room);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new jump moves the video
  }, [jump]);

  // Fill the bars as the video runs, straight on the page so React isn't asked every frame.
  const paint = () => {
    const el = ref.current;
    const row = bars.current;
    if (!el || !row) return;
    const t = el.currentTime;
    tour.rooms.forEach((r, i) => {
      const end = tour.rooms[i + 1]?.from ?? (el.duration || r.from + 1);
      const done = Math.min(Math.max((t - r.from) / (end - r.from), 0), 1);
      (row.children[i].firstElementChild as HTMLElement).style.transform = `scaleX(${done})`;
    });
    const now = roomAt(tour, t);
    if (now !== room) {
      setRoom(now);
      onRoom?.(now);
    }
  };
  const paintRef = useRef(paint);
  useEffect(() => {
    paintRef.current = paint;
  });
  useEffect(() => {
    if (!playing || !loaded) return;
    let frame = 0;
    const tick = () => {
      paintRef.current();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, loaded]);

  const tap = (step: 1 | -1) => {
    onToggle(true);
    const to = room + step;
    if (to >= 0 && to < tour.rooms.length) go(to);
    else go(step === 1 ? 0 : room);
  };

  return (
    <div
      role="group"
      aria-label={`Video of the ${name}`}
      className={`relative overflow-hidden bg-surface text-paper ${className}`}
    >
      <FadeImage src={tour.poster} alt={tour.alt} fill sizes={sizes} className="object-cover" />
      <video
        ref={ref}
        src={loaded ? tour.src : undefined}
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setStarted(true)}
        onSeeked={() => paintRef.current()}
        className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${started ? "opacity-100" : "opacity-0"}`}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-ink/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink/70 to-transparent"
      />
      <div ref={bars} aria-hidden="true" className="absolute inset-x-3 top-3 z-10 flex gap-1">
        {tour.rooms.map((r) => (
          <span key={r.name} className="h-[3px] flex-1 overflow-hidden rounded-full bg-paper/35">
            <span className="block h-full origin-left bg-paper" style={{ transform: "scaleX(0)" }} />
          </span>
        ))}
      </div>
      <button
        type="button"
        onClick={() => tap(-1)}
        aria-label={`Go back one room in the ${name}`}
        className="absolute inset-y-0 left-0 w-1/3 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-inset"
      />
      <button
        type="button"
        onClick={() => tap(1)}
        aria-label={`Next room in the ${name}`}
        className="absolute inset-y-0 right-0 w-2/3 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-inset"
      />
      <p className="pointer-events-none absolute bottom-2.5 left-4 z-10 text-[1.0625rem]">
        {tour.rooms[room].name}
      </p>
      <PlayButton playing={playing} onClick={() => onToggle(!playing)} what={name} />
    </div>
  );
}
