"use client";

import { motion, useReducedMotion } from "motion/react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { site } from "@/content/site";

// A soft band of blur behind the text: strongest at the bottom, gone by the middle of the
// screen, with no edge. The rest of the video stays sharp.
const BLUR_MASK = "linear-gradient(to top, black 0%, black 35%, transparent 75%)";

/** One screen of video with the headline already in place over a soft band of blur. */
export function Hero() {
  const reduce = useReducedMotion() === true;
  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 1, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section
      data-hero
      aria-label="Introduction"
      className="relative h-svh min-h-[40rem] overflow-hidden bg-ink text-paper"
    >
      <video
        className="absolute inset-0 size-full object-cover"
        autoPlay={!reduce}
        muted
        loop
        playsInline
        preload="metadata"
        poster="/video/hero-poster.webp"
        aria-hidden="true"
      >
        <source src="/video/hero-720.mp4" type="video/mp4" media="(max-width: 767px)" />
        <source src="/video/hero-1080.mp4" type="video/mp4" />
      </video>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 backdrop-blur-2xl"
        style={{ maskImage: BLUR_MASK, WebkitMaskImage: BLUR_MASK }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/25 via-45% to-transparent to-75%"
      />

      <div className="absolute inset-x-0 bottom-0 pb-36 md:pb-44">
        <Container>
          <motion.p {...enter(0.1)} className="text-[0.9375rem] text-paper/80">
            Shortlet apartments in Lekki Phase 1, Lagos
          </motion.p>
          <motion.h1 {...enter(0.2)} className="mt-4 max-w-[15ch] text-display text-balance md:mt-6">
            A calm place to land in Lagos
          </motion.h1>
          <motion.div {...enter(0.35)} className="mt-8 grid gap-7 md:mt-10 md:grid-cols-12 md:items-end">
            <p className="max-w-[40ch] text-lead text-paper/85 md:col-span-6">
              Power that stays on, a host who picks up, and a better rate when you book with us directly.
            </p>
            {/* Main button first on phones; on wide screens it sits at the far right. */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 md:col-span-6 md:flex-row-reverse md:justify-start">
              <Button href="/apartments" variant="light" size="lg">
                See the apartments
              </Button>
              <a
                href={`https://wa.me/${site.whatsapp}`}
                className="inline-flex h-14 items-center gap-2.5 text-[1.0625rem] text-paper/90 underline decoration-paper/30 decoration-1 underline-offset-[6px] transition-colors hover:text-paper hover:decoration-paper"
              >
                <MessageCircle aria-hidden="true" strokeWidth={1.5} className="size-5" />
                Ask on WhatsApp
              </a>
            </div>
          </motion.div>
        </Container>
      </div>
    </section>
  );
}
