import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Guide } from "@/content/types";
import { readingMinutes } from "@/lib/blog";
import { plural } from "@/lib/format";

/** One line of the guides handbook: small photo, title and summary, reading time. */
export function GuideRow({ guide }: { guide: Guide }) {
  return (
    <Link
      href={`/guides/${guide.slug}`}
      className="group grid grid-cols-[6rem_1fr] items-start gap-5 border-b border-line py-6 md:grid-cols-[10rem_1fr_auto] md:gap-8 md:py-8"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
        <Image
          draggable={false}
          src={guide.cover.src}
          alt=""
          fill
          sizes="160px"
          className="object-cover transition-transform duration-[1200ms] ease-out-quart group-hover:scale-[1.05]"
        />
      </div>
      <div>
        <h3 className="max-w-[26ch] text-h3 decoration-1 underline-offset-4 group-hover:underline">
          {guide.title}
        </h3>
        <p className="mt-2 max-w-[52ch] text-[0.9375rem] leading-[1.6] text-muted">{guide.excerpt}</p>
        <p className="mt-3 text-[0.875rem] text-muted md:hidden">
          {plural(readingMinutes(guide.body), "minute")} to read
        </p>
      </div>
      <div className="hidden items-center gap-4 pt-1.5 text-[0.875rem] text-muted md:flex">
        {plural(readingMinutes(guide.body), "minute")} to read
        <ArrowRight
          aria-hidden="true"
          strokeWidth={1.5}
          className="size-5 text-ink transition-transform duration-500 ease-out-quart group-hover:translate-x-1"
        />
      </div>
    </Link>
  );
}
