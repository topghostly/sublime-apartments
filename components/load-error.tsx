"use client";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

/** Shown in place of a page that could not load. Most of the time it is the network. */
export function LoadError({ retry, home }: { retry: () => void; home: { href: string; label: string } }) {
  return (
    <Container className="flex min-h-[80svh] flex-col justify-center pt-36 pb-24">
      <div role="alert">
        <h1 className="max-w-[14ch] text-h1">This page did not load</h1>
        <p className="mt-6 max-w-[44ch] text-[0.9375rem] leading-[1.6] text-muted">
          It may be the network. Please wait a moment and try again.
        </p>
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button onClick={retry}>Try again</Button>
        <Button href={home.href} variant="outline">
          {home.label}
        </Button>
      </div>
    </Container>
  );
}
