"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PlayButton } from "@/components/video/play-button";
import { useAutoplay } from "@/components/video/use-autoplay";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { building } from "@/content/photos";
import { heroVideo } from "@/content/videos";

// The courtyard photo is upright, so phones get it whole; wide screens get the front of the house.
const {
  props: { srcSet: wide },
} = getImageProps({ ...building.front, width: 1920, height: 1440, sizes: "100vw" });
const {
  props: { srcSet: tall, ...photo },
} = getImageProps({
  ...building.courtyard,
  alt: building.front.alt,
  width: 1296,
  height: 1728,
  sizes: "100vw",
  loading: "eager",
  fetchPriority: "high",
});

// A soft band of blur behind the text: strongest at the bottom, gone by the middle of the
// screen, with no edge. The rest of the photo stays sharp.
const BLUR_MASK = "linear-gradient(to top, black 0%, black 35%, transparent 75%)";

/** Runs `start` once the opening animation has lifted, or straight away if there isn't one. */
function afterIntro(start: () => void) {
  const root = document.documentElement;
  if (root.dataset.intro !== "play") {
    start();
    return () => {};
  }
  const watch = new MutationObserver(() => {
    if (root.dataset.intro === "play") return;
    watch.disconnect();
    start();
  });
  watch.observe(root, { attributeFilter: ["data-intro"] });
  return () => watch.disconnect();
}

/**
 * One screen of the building with the headline already in place over a soft band of blur. The
 * client's video runs over his photo, which shows while it loads and stays for anyone it
 * shouldn't start by itself for. Phones and wide screens each have their own cut.
 */
export function Hero() {
  const auto = useAutoplay();
  const video = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string>();
  const [choice, setChoice] = useState<boolean | null>(null);
  const [started, setStarted] = useState(false);
  const on = choice ?? auto;

  useEffect(() => {
    if (!on) return;
    return afterIntro(() =>
      setSrc(
        (now) => now ?? (window.matchMedia("(min-width: 768px)").matches ? heroVideo.wide : heroVideo.tall),
      ),
    );
  }, [on]);

  // Runs only while it can be seen.
  useEffect(() => {
    const el = video.current;
    if (!el || !src || !on) return;
    const inView = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    inView.observe(el);
    return () => {
      inView.disconnect();
      el.pause();
    };
  }, [on, src]);

  return (
    <section
      data-hero
      aria-label="Introduction"
      className="relative h-svh min-h-[40rem] overflow-hidden bg-ink text-paper"
    >
      <picture>
        <source media="(min-width: 768px)" srcSet={wide} sizes="max(100vw, 134vh)" />
        <source srcSet={tall} sizes="max(100vw, 76vh)" />
        {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes with getImageProps */}
        <img {...photo} className="hero-photo absolute inset-0 size-full object-cover md:object-bottom" />
      </picture>
      <video
        ref={video}
        src={src}
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setStarted(true)}
        className={`absolute inset-x-0 top-0 h-[72%] w-full object-cover transition-opacity duration-1000 max-md:[mask-image:linear-gradient(to_bottom,black_70%,transparent)] md:h-full ${started ? "opacity-100" : "opacity-0"}`}
      />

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
        className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/45 via-50% to-ink/10 to-85%"
      />

      <div className="absolute inset-x-0 bottom-0 pb-36 md:pb-44">
        <Container>
          <h1 className="hero-rise max-w-[15ch] text-display text-balance [--wait:0.1s]">
            A quiet place to stay in Akure
          </h1>
          <div className="hero-rise relative mt-8 grid gap-7 [--wait:0.25s] md:mt-10 md:grid-cols-12 md:items-end">
            <p className="max-w-[40ch] text-lead text-pretty text-paper/85 md:col-span-6">
              Electricity and internet 24 hours a day, a smart lock on every door, and a house manager to help
              you.
            </p>
            {/* Main button first on phones; on wide screens it sits at the far right. */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 max-md:pr-11 md:col-span-6 md:flex-row-reverse md:justify-start">
              <Button href="/apartments" variant="light" size="lg">
                See the apartments
              </Button>
              <WhatsAppButton
                look="link"
                side="top"
                className="inline-flex h-14 items-center gap-2.5 text-[1.0625rem] text-paper/90 underline decoration-paper/30 decoration-1 underline-offset-[6px] transition-colors hover:text-paper hover:decoration-paper"
              >
                Ask on WhatsApp
              </WhatsAppButton>
            </div>
            {/* Level with the last line of buttons, but out in the page margin, away from the words.
                A phone's margin is too thin for a thumb, so there it ends that line instead. */}
            <PlayButton
              look="bare"
              playing={on}
              onClick={() => setChoice(!on)}
              what="Sublime Apartments from above"
              className="absolute -right-4 bottom-1.5 md:-right-[2.625rem] lg:-right-[3.375rem]"
            />
          </div>
        </Container>
      </div>
    </section>
  );
}
