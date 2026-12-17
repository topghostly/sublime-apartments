import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Container } from "@/components/ui/container";
import { PostCard } from "@/components/guides/post-card";
import { posts } from "@/content/posts";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Guides",
  description: "Practical guides to arriving in Lagos, getting around Lekki and making the most of your stay.",
};

export default function GuidesPage() {
  const [lead, ...rest] = posts;
  return (
    <>
      <PageHeader
        eyebrow="Guides"
        title="Notes for your stay in Lekki"
        description="Written for guests: how to get here, where to eat, and what to do with a free afternoon."
      />
      <Container className="pb-28 md:pb-40">
        <Link href={`/guides/${lead.slug}`} className="group grid gap-8 md:grid-cols-12 md:gap-8">
          <div className="relative aspect-[4/3] overflow-hidden bg-surface md:col-span-7">
            <Image
              src={lead.cover.src}
              alt={lead.cover.alt}
              fill
              priority
              sizes="(min-width: 768px) 58vw, 100vw"
              className="object-cover transition-transform duration-[1200ms] ease-out-quart group-hover:scale-[1.03]"
            />
          </div>
          <div className="flex flex-col justify-end md:col-span-5">
            <p className="text-[0.875rem] text-muted">
              {formatDate(lead.date, { year: true }).replace(/^\w+ /, "")}, {lead.readMinutes} min read
            </p>
            <h2 className="text-h2 mt-3 max-w-[16ch] decoration-1 underline-offset-[6px] group-hover:underline">
              {lead.title}
            </h2>
            <p className="mt-5 max-w-[44ch] text-[0.9375rem] leading-[1.6] text-muted">{lead.excerpt}</p>
          </div>
        </Link>
        <div className="mt-20 grid gap-12 border-t border-line pt-12 md:mt-28 md:grid-cols-3 md:gap-3">
          {rest.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      </Container>
    </>
  );
}
