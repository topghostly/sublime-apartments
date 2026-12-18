import Image from "next/image";
import Link from "next/link";
import type { Apartment } from "@/content/types";
import { naira } from "@/lib/format";
import { ApartmentFacts } from "./apartment-facts";
import { LogoMark } from "@/components/logo";

type ApartmentCardProps = {
  apartment: Apartment;
  /** Large cards use a wider photo and bigger type. */
  size?: "lg" | "md";
  priority?: boolean;
};

export function ApartmentCard({ apartment: a, size = "md", priority = false }: ApartmentCardProps) {
  return (
    <Link href={`/apartments/${a.slug}`} className="group block">
      <div
        className={`relative overflow-hidden bg-surface ${size === "lg" ? "aspect-[4/3] md:aspect-[16/10]" : "aspect-[4/3]"}`}
      >
        <Image
          src={a.images[0].src}
          alt={a.images[0].alt}
          fill
          priority={priority}
          sizes={size === "lg" ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"}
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
      <p className="mt-2 max-w-[52ch] text-[0.9375rem] text-muted">{a.tagline}</p>
      <ApartmentFacts apartment={a} className="mt-5 border-t border-line pt-4" />
    </Link>
  );
}

/** Placeholder tile that keeps the catalog honest while there is one apartment. */
export function ComingSoonCard() {
  return (
    <div className="flex h-full min-h-72 flex-col justify-between bg-surface p-6 md:p-8">
      <div className="flex items-start justify-between">
        <p className="text-[0.9375rem] text-muted">Coming next</p>
        <LogoMark className="h-10 w-auto text-ink/15" />
      </div>
      <div>
        <p className="max-w-[18ch] text-h3">More residences in Lekki and Ikoyi.</p>
        <p className="mt-3 max-w-[36ch] text-[0.9375rem] text-muted">
          We are adding apartments slowly and only where we can host them properly. Ask us on WhatsApp to hear
          first.
        </p>
      </div>
    </div>
  );
}
