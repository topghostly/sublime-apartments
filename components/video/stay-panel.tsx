import { Button } from "@/components/ui/button";
import type { Clip } from "@/content/videos";
import { ClipVideo } from "./clip-video";

/** Ends a page of reading with a look inside an apartment and a way to book it. */
export function StayPanel({ clip, className = "" }: { clip: Clip; className?: string }) {
  return (
    <div className={`grid bg-surface sm:grid-cols-[1fr_minmax(0,15rem)] ${className}`}>
      <div className="relative aspect-[4/3] overflow-hidden sm:order-1 sm:aspect-[4/5]">
        <ClipVideo clip={clip} sizes="(min-width: 640px) 240px, 100vw" />
      </div>
      <div className="flex flex-col items-start justify-between gap-8 p-6 md:p-8">
        <div>
          <p className="max-w-[18ch] text-h3">Do you want to stay with us in Akure?</p>
          <p className="mt-3 max-w-[36ch] text-[0.9375rem] leading-[1.6] text-muted">
            See inside every apartment, the price for one night and the days that are free.
          </p>
        </div>
        <Button href="/apartments">See the apartments</Button>
      </div>
    </div>
  );
}
