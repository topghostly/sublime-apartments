"use client";

import { useRef, useState } from "react";
import type { Tour } from "@/content/videos";
import { TourPlayer } from "./tour-player";
import { useAutoplay } from "./use-autoplay";
import { useOnScreen } from "./use-on-screen";

/** An apartment's video with its rooms listed beside it: pick a room and the video goes there. */
export function RoomTour({ tour, name }: { tour: Tour; name: string }) {
  const auto = useAutoplay();
  const frame = useRef<HTMLDivElement>(null);
  const { near, seen } = useOnScreen(frame, 0.35);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [room, setRoom] = useState(0);
  const [jump, setJump] = useState<{ room: number } | null>(null);
  const on = choice ?? auto;

  return (
    <div className="grid gap-6 sm:grid-cols-[minmax(0,20rem)_1fr] sm:gap-8">
      <div ref={frame}>
        <TourPlayer
          tour={tour}
          name={name}
          sizes="(min-width: 640px) 320px, 100vw"
          load={near && on}
          playing={on && seen}
          onToggle={setChoice}
          onRoom={setRoom}
          jump={jump}
        />
      </div>
      <ul className="self-end border-t border-line">
        {tour.rooms.map((r, i) => (
          <li key={r.name} className="border-b border-line">
            <button
              type="button"
              aria-pressed={i === room}
              onClick={() => {
                setChoice(true);
                setRoom(i);
                setJump({ room: i });
              }}
              className="group block w-full py-4 text-left outline-none focus-visible:bg-surface"
            >
              <span className="flex items-center text-[1.0625rem] text-muted transition-colors group-hover:text-ink group-aria-pressed:text-ink">
                <span
                  aria-hidden="true"
                  className="h-px w-0 bg-ink transition-[width,margin] duration-500 ease-out-quart group-aria-pressed:mr-3 group-aria-pressed:w-6"
                />
                {r.name}
              </span>
              <span className="mt-1 block text-[0.9375rem] leading-[1.5] text-muted">{r.text}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
