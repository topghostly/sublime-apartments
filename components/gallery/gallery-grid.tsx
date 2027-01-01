"use client";

import { FadeImage as Image } from "@/components/ui/fade-image";
import NextImage from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import type { Img } from "@/content/types";

type GalleryGridProps = {
  images: Img[];
  /** How many photos show in the grid; the rest open in the viewer. */
  show?: number;
};

const small = "aspect-square md:col-span-3 md:aspect-auto";
const wide = "aspect-square md:col-span-6 md:aspect-auto";

/** Grid placement by number of photos, so three or four fill the frame as neatly as five. */
function placement(i: number, count: number): string {
  if (i === 0) return "col-span-2 aspect-[4/3] md:col-span-6 md:row-span-2 md:aspect-auto";
  if (count === 2) return "col-span-2 aspect-[4/3] md:col-span-6 md:row-span-2 md:aspect-auto";
  if (count === 3) return wide;
  if (count === 4 && i === 1) return "col-span-2 aspect-[2/1] md:col-span-6 md:aspect-auto";
  return small;
}

export function GalleryGrid({ images, show = 5 }: GalleryGridProps) {
  const [index, setIndex] = useState<number | null>(null);
  const visible = images.slice(0, show);

  return (
    <>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-12 md:grid-rows-[repeat(2,clamp(220px,21vw,380px))] md:gap-3">
        {visible.map((img, i) => (
          <button
            key={img.src}
            type="button"
            onClick={() => setIndex(i)}
            className={`group relative overflow-hidden bg-surface ${placement(i, visible.length)}`}
            aria-label={`Open photo ${i + 1} of ${images.length}: ${img.alt}`}
          >
            <Image
              draggable={false}
              src={img.src}
              alt={img.alt}
              fill
              sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
              className="object-cover transition-transform duration-[1200ms] ease-out-quart group-hover:scale-[1.03]"
            />
            {i === visible.length - 1 && images.length > show && (
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-2 rounded-full bg-paper px-3.5 py-2 text-[0.875rem]">
                <Images aria-hidden="true" strokeWidth={1.5} className="size-4" />
                All {images.length} photos
              </span>
            )}
          </button>
        ))}
      </div>
      {index !== null && <Lightbox images={images} start={index} onClose={() => setIndex(null)} />}
    </>
  );
}

/**
 * Full-screen viewer. The photos sit side by side in a strip that snaps, so phones swipe it
 * with the same feel as their own gallery; arrows, keys and the small photos below move it too.
 */
function Lightbox({ images, start, onClose }: { images: Img[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const strip = useRef<HTMLDivElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const n = images.length;

  const go = useCallback(
    (to: number) => {
      const el = strip.current;
      if (!el) return;
      const target = (to + n) % n;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // Glide to a neighbour; jump further than that, rather than racing past every photo.
      const near = Math.abs(target - Math.round(el.scrollLeft / el.clientWidth)) === 1;
      el.scrollTo({ left: target * el.clientWidth, behavior: near && !calm ? "smooth" : "instant" });
    },
    [n],
  );

  // Open on the photo that was tapped, before the first paint.
  useLayoutEffect(() => {
    const el = strip.current;
    if (el) el.scrollLeft = start * el.clientWidth;
  }, [start]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") go(i - 1);
      if (e.key === "ArrowRight") go(i + 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, go, i]);

  useEffect(() => {
    const html = document.documentElement;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = "";
    };
  }, []);

  // Keep the current small photo in view.
  useEffect(() => {
    const row = thumbs.current;
    const thumb = row?.children[i] as HTMLElement | undefined;
    if (row && thumb) row.scrollTo({ left: thumb.offsetLeft - (row.clientWidth - thumb.clientWidth) / 2 });
  }, [i]);

  const btn = "grid size-12 place-items-center rounded-[2px] text-paper transition-colors hover:bg-paper/10";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      className="fixed inset-0 z-[70] flex flex-col bg-ink text-paper"
    >
      <div className="flex items-center justify-between px-4 py-3 md:px-6">
        <p className="text-[0.9375rem] text-paper/70 tabular-nums">
          {i + 1} of {n}
        </p>
        <button type="button" onClick={onClose} className={btn} aria-label="Close photo viewer" autoFocus>
          <X strokeWidth={1.5} className="size-6" />
        </button>
      </div>
      <div
        ref={strip}
        onScroll={(e) => {
          const el = e.currentTarget;
          setI(Math.min(n - 1, Math.max(0, Math.round(el.scrollLeft / el.clientWidth))));
        }}
        className="flex min-h-0 flex-1 snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-contain"
      >
        {images.map((img, k) => (
          <div key={img.src} aria-hidden={k !== i} className="relative h-full w-full shrink-0 snap-center">
            <NextImage
              draggable={false}
              src={img.src}
              alt={img.alt}
              fill
              loading={Math.abs(k - i) <= 1 ? "eager" : "lazy"}
              sizes="100vw"
              className="object-contain"
            />
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-6">
        <button type="button" onClick={() => go(i - 1)} className={btn} aria-label="Previous photo">
          <ChevronLeft strokeWidth={1.5} className="size-6" />
        </button>
        <p aria-live="polite" className="text-center text-[0.9375rem] leading-[1.45] text-paper/70">
          {images[i].alt}
        </p>
        <button type="button" onClick={() => go(i + 1)} className={btn} aria-label="Next photo">
          <ChevronRight strokeWidth={1.5} className="size-6" />
        </button>
      </div>
      <div
        ref={thumbs}
        className="relative flex shrink-0 [scrollbar-width:none] gap-1.5 overflow-x-auto px-4 pb-5 md:mx-auto md:max-w-full md:px-6"
      >
        {images.map((img, k) => (
          <button
            key={img.src}
            type="button"
            onClick={() => go(k)}
            aria-label={`Photo ${k + 1}`}
            aria-current={k === i}
            className={`relative h-12 w-16 shrink-0 overflow-hidden transition-opacity duration-300 md:h-14 md:w-[4.75rem] ${k === i ? "" : "opacity-40 hover:opacity-80"}`}
          >
            <NextImage draggable={false} src={img.src} alt="" fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
