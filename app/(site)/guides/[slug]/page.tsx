import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { BlockContent } from "@/components/content/block-content";
import { GuideRow } from "@/components/guides/guide-row";
import { getGuide, guides } from "@/content/guides";
import { site } from "@/content/site";
import { readingMinutes } from "@/lib/blog";
import { monthYear, plural } from "@/lib/format";
import { ogImage } from "@/lib/og";

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  const image = { url: ogImage(guide.cover.src), width: 1200, height: 630, alt: guide.cover.alt };
  return {
    title: guide.title,
    description: guide.excerpt,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      type: "article",
      url: `/guides/${guide.slug}`,
      siteName: site.name,
      locale: "en_NG",
      title: guide.title,
      description: guide.excerpt,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: guide.title, description: guide.excerpt, images: [image] },
  };
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  const more = guides.filter((g) => g.slug !== guide.slug).slice(0, 3);

  return (
    <article className="pt-28 md:pt-32">
      <Container>
        <nav aria-label="Breadcrumb" className="text-[0.875rem] text-muted">
          <Link href="/guides" className="hover:text-ink">
            Guides
          </Link>
          <span aria-hidden="true" className="px-2">
            /
          </span>
          <span aria-current="page" className="text-ink">
            {guide.title}
          </span>
        </nav>
        <header className="mt-8 grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            <p className="text-[0.875rem]">{guide.section}</p>
            <h1 className="mt-4 max-w-[16ch] text-h1">{guide.title}</h1>
          </div>
          <div className="flex flex-col justify-end gap-3 lg:col-span-4">
            <p className="max-w-[40ch] text-[0.9375rem] leading-[1.6] text-muted">{guide.excerpt}</p>
            <p className="text-[0.875rem] text-muted">
              {plural(readingMinutes(guide.body), "minute")} to read. Updated {monthYear(guide.updated)}.
            </p>
          </div>
        </header>
        <div className="relative mt-12 aspect-[4/3] overflow-hidden bg-surface md:mt-16 md:aspect-[16/9]">
          <Image
            draggable={false}
            src={guide.cover.src}
            alt={guide.cover.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>

        <div className="mx-auto mt-14 max-w-[68ch] md:mt-20">
          <BlockContent blocks={guide.body} />
          <div className="mt-14 flex flex-wrap items-center gap-4 border-t border-line pt-8">
            <p className="text-[0.9375rem] text-muted">Do you have a question about your stay?</p>
            <Button href="/contact" variant="outline" size="sm">
              Ask us
            </Button>
          </div>
        </div>
      </Container>

      <Container className="pt-28 pb-28 md:pt-40 md:pb-40">
        <div className="grid gap-6 border-t border-ink pt-8 lg:grid-cols-12 lg:gap-8">
          <h2 className="text-h3 lg:col-span-3">More guides</h2>
          <div className="lg:col-span-9">
            {more.map((g) => (
              <GuideRow key={g.slug} guide={g} />
            ))}
          </div>
        </div>
      </Container>
    </article>
  );
}
