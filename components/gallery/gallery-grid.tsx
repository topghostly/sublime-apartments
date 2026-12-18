"use client";

import { FadeImage as Image } from "@/components/ui/fade-image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import type { Img } from "@/content/types";

type GalleryGridProps = {
  images: Img[];
  /** How many photos show in the grid; the rest open in the viewer. */
  show?: number;
};

// Grid placement for the first five photos on desktop.
const layout = [
  "col-span-2 aspect-[4/3] md:col-span-6 md:row-span-2 md:aspect-auto",
  "aspect-square md:col-span-3 md:aspect-auto",
  "aspect-square md:col-span-3 md:aspect-auto",
  "aspect-square md:col-span-3 md:aspect-auto",
  "aspect-square md:col-span-3 md:aspect-auto",
];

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
            className={`group relative overflow-hidden bg-surface ${layout[i] ?? "aspect-square md:col-span-3"}`}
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

function Lightbox({ images, start, onClose }: { images: Img[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const n = images.length;
  const prev = useCallback(() => setI((v) => (v - 1 + n) % n), [n]);
  const next = useCallback(() => setI((v) => (v + 1) % n), [n]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    const html = document.documentElement;
    html.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      html.style.overflow = "";
    };
  }, [onClose, prev, next]);

  const img = images[i];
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
      <div className="relative flex-1">
        <Image
          draggable={false}
          key={img.src}
          src={img.src}
          alt={img.alt}
          fill
          sizes="100vw"
          className="object-contain"
        />
      </div>
      <div className="flex items-center justify-between gap-4 px-4 py-4 md:px-6">
        <button type="button" onClick={prev} className={btn} aria-label="Previous photo">
          <ChevronLeft strokeWidth={1.5} className="size-6" />
        </button>
        <p className="line-clamp-1 text-center text-[0.9375rem] text-paper/70">{img.alt}</p>
        <button type="button" onClick={next} className={btn} aria-label="Next photo">
          <ChevronRight strokeWidth={1.5} className="size-6" />
        </button>
      </div>
    </div>
  );
}
