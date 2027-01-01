"use client";

import Image from "next/image";
import { useState } from "react";
import { FadeImage } from "@/components/ui/fade-image";
import { WhatsAppButton } from "@/components/whatsapp-button";
import type { Look } from "@/content/photos";

const cells = [
  "col-span-2 aspect-[4/5] sm:aspect-[4/3] md:row-span-2 md:aspect-auto",
  "aspect-square md:aspect-auto",
  "aspect-square md:aspect-auto",
];
const sizes = [
  "(min-width: 768px) 66vw, 100vw",
  "(min-width: 768px) 33vw, 50vw",
  "(min-width: 768px) 33vw, 50vw",
];

/**
 * Every two-bedroom flat is decorated around its own paintings, so the paintings are the
 * buttons: tap one and the photos change to the rooms of the flat it hangs in.
 */
export function LookPicker({ looks }: { looks: Look[] }) {
  const [current, setCurrent] = useState(0);
  // A flat's photos are only downloaded once someone points at its painting.
  const [wanted, setWanted] = useState<number[]>([0]);
  const want = (i: number) => setWanted((w) => (w.includes(i) ? w : [...w, i]));
  const look = looks[current];

  return (
    <div className="grid md:grid-cols-[1fr_auto] md:items-end">
      <div
        role="group"
        aria-label="Choose a flat by its painting"
        className="grid grid-cols-4 gap-3 md:w-fit md:gap-5"
      >
        {looks.map((l, i) => (
          <button
            key={l.name}
            type="button"
            aria-pressed={i === current}
            onPointerEnter={() => want(i)}
            onFocus={() => want(i)}
            onClick={() => {
              want(i);
              setCurrent(i);
            }}
            className="group text-left outline-none"
          >
            <span className="relative block aspect-square overflow-hidden bg-surface ring-1 ring-transparent ring-offset-4 transition-shadow duration-300 group-hover:ring-ink/25 group-focus-visible:ring-2 group-focus-visible:ring-ink group-aria-pressed:ring-2 group-aria-pressed:ring-ink md:w-32 lg:w-36">
              <Image
                draggable={false}
                src={l.painting}
                alt=""
                fill
                sizes="(min-width: 768px) 144px, 25vw"
                className="object-cover"
              />
            </span>
            <span className="mt-3 block text-[0.875rem] text-muted transition-colors group-hover:text-ink group-aria-pressed:text-ink md:text-[0.9375rem]">
              {l.name}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-2 gap-2 md:order-1 md:col-span-2 md:mt-10 md:aspect-[2/1] md:grid-cols-3 md:grid-rows-2 md:gap-3">
        {cells.map((cell, slot) => (
          <div key={slot} className={`relative overflow-hidden bg-surface ${cell}`}>
            {wanted.map((i) => (
              <div
                key={looks[i].name}
                aria-hidden={i !== current}
                className={`absolute inset-0 transition-opacity duration-700 ease-out-quart ${i === current ? "opacity-100" : "opacity-0"}`}
              >
                <FadeImage
                  src={looks[i].rooms[slot].src}
                  alt={looks[i].rooms[slot].alt}
                  fill
                  sizes={sizes[slot]}
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        ))}
      </div>
      {/* Under the photos on phones, beside the paintings on wide screens. */}
      <div className="mt-6 md:mt-0">
        <WhatsAppButton
          variant="outline"
          align="end"
          message={`Hello, I like the two-bedroom flat with the ${look.name.toLowerCase()} painting. Is it free?`}
        >
          Ask about this flat
        </WhatsAppButton>
      </div>
    </div>
  );
}
