import { FadeImage as Image } from "@/components/ui/fade-image";
import Link from "next/link";
import type { Apartment } from "@/content/types";
import { naira } from "@/lib/format";
import { ApartmentFacts } from "./apartment-facts";

type ApartmentCardProps = {
  apartment: Apartment;
  /** Large cards (two to a row) use bigger type. */
  size?: "lg" | "md";
  priority?: boolean;
};

export function ApartmentCard({ apartment: a, size = "md", priority = false }: ApartmentCardProps) {
  return (
    // A column that fills its grid cell, so the facts line up across a row whatever the tagline length.
    <Link href={`/apartments/${a.slug}`} className="group flex h-full flex-col">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
        <Image
          draggable={false}
          src={a.images[0].src}
          alt={a.images[0].alt}
          fill
          priority={priority}
          sizes={size === "lg" ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"}
          className="object-cover transition-transform duration-[1200ms] ease-out-quart group-hover:scale-[1.03]"
        />
        <span className="absolute top-4 left-4 rounded-full bg-paper/95 px-3 py-1 text-[0.8125rem]">
          {a.area}
        </span>
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <h3 className={size === "lg" ? "text-h2" : "text-h3"}>{a.name}</h3>
        <p className="shrink-0 text-right">
          <span className="text-[1.25rem] font-medium tracking-[-0.01em]">{naira(a.pricePerNight)}</span>
          <span className="text-[0.875rem] text-muted"> a night</span>
        </p>
      </div>
      <p className="mt-2 mb-5 max-w-[52ch] text-[0.9375rem] text-muted">{a.tagline}</p>
      <ApartmentFacts apartment={a} className="mt-auto border-t border-line pt-4" />
    </Link>
  );
}
