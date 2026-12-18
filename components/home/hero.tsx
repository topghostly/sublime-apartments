"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

/**
 * Full-screen video that stays pinned while you scroll. As you scroll it
 * blurs and darkens, and the headline rises in over it.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const blur = useTransform(scrollYProgress, [0, 0.55], [0, 20]);
  const filter = useTransform(blur, (b) => `blur(${b}px)`);
  const scale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const shade = useTransform(scrollYProgress, [0, 0.55], [0.12, 0.5]);
  const introOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);
  const textOpacity = useTransform(scrollYProgress, [0.18, 0.48], [0, 1]);
  const textY = useTransform(scrollYProgress, [0.18, 0.55], [64, 0]);

  const still = reduce === true;

  return (
    <section
      ref={ref}
      data-hero
      aria-label="Introduction"
      className={`relative bg-ink text-paper ${still ? "h-svh" : "h-[230svh]"}`}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.div className="absolute inset-0" style={still ? undefined : { filter, scale }}>
          <video
            className="size-full object-cover"
            autoPlay={!still}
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
        </motion.div>

        <motion.div
          aria-hidden="true"
          className="absolute inset-0 bg-ink"
          style={{ opacity: still ? 0.5 : shade }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/45 to-transparent"
        />

        {/* First view: just the room, a place name and a nudge to scroll. */}
        {!still && (
          <motion.div style={{ opacity: introOpacity }} className="absolute inset-x-0 bottom-0">
            <Container className="flex items-end justify-between pb-8 text-[0.9375rem] md:pb-10">
              <p className="max-w-[40ch] text-paper/85">The Residence, Lekki Phase 1, Lagos</p>
              <p className="flex items-center gap-2 text-paper/85">
                Scroll
                <ArrowDown aria-hidden="true" strokeWidth={1.5} className="size-4 animate-bounce" />
              </p>
            </Container>
          </motion.div>
        )}

        <motion.div
          style={still ? undefined : { opacity: textOpacity, y: textY }}
          className="absolute inset-0 flex items-end"
        >
          <Container className="pb-40 md:pb-48">
            <h1 className="max-w-[11ch] text-display">A calm place to land in Lagos</h1>
            <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-12 md:items-end">
              <p className="max-w-[40ch] text-lead text-paper/85 md:col-span-6">
                A two-bedroom apartment in Lekki Phase 1 with power that stays on, a host who picks up, and a
                better rate when you book with us directly.
              </p>
              <div className="flex flex-wrap gap-3 md:col-span-6 md:justify-end">
                <Button href="/apartments/the-residence" variant="light" size="lg">
                  See the apartment
                </Button>
              </div>
            </div>
          </Container>
        </motion.div>
      </div>
    </section>
  );
}
