import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Container } from "@/components/ui/container";
import { BlogCard, PostMeta } from "@/components/blog/blog-card";
import { StayPanel } from "@/components/video/stay-panel";
import { tours } from "@/content/videos";
import { getPosts } from "@/lib/data/blog";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Short and simple posts to help you choose, book and enjoy your stay with Sublime Apartments in Akure.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const [lead, ...rest] = await getPosts();
  return (
    <>
      <PageHeader
        eyebrow="Blog"
        title="Read before you come"
        description="Short and simple posts. They help you choose an apartment, book it and enjoy your stay."
      />
      <Container className="pb-28 md:pb-40">
        {lead ? (
          <>
            <Link href={`/blog/${lead.slug}`} className="group block">
              <div className="relative aspect-[4/3] overflow-hidden bg-surface md:aspect-[21/9]">
                <Image
                  draggable={false}
                  src={lead.cover.src}
                  alt={lead.cover.alt}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover transition-transform duration-[1200ms] ease-out-quart group-hover:scale-[1.02]"
                  style={{ objectPosition: lead.cover.position }}
                />
              </div>
              <div className="mt-8 grid gap-5 lg:grid-cols-12 lg:gap-8">
                <div className="lg:col-span-7">
                  <PostMeta post={lead} />
                  <h2 className="mt-3 max-w-[20ch] text-h2 decoration-1 underline-offset-[6px] group-hover:underline">
                    {lead.title}
                  </h2>
                </div>
                <p className="max-w-[44ch] text-[0.9375rem] leading-[1.6] text-muted lg:col-span-4 lg:col-start-9 lg:self-end">
                  {lead.excerpt}
                </p>
              </div>
            </Link>

            {rest.length > 0 && (
              <div className="mt-20 grid gap-x-3 gap-y-16 border-t border-line pt-12 md:mt-28 md:grid-cols-2">
                {rest.map((p) => (
                  <BlogCard key={p.slug} post={p} />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="border-t border-line pt-10">
            <p className="text-h3">Our first post is coming soon.</p>
            <p className="mt-3 max-w-[48ch] text-[0.9375rem] leading-[1.6] text-muted">
              For now, please read our guides. They tell you about coming and leaving, the house rules,
              electricity and internet.
            </p>
            <Link
              href="/guides"
              className="mt-6 inline-block text-[0.9375rem] underline decoration-1 underline-offset-4 hover:no-underline"
            >
              Read the guides
            </Link>
          </div>
        )}
        <StayPanel clip={tours["mini-flat-oba-ile"]!} className="mt-20 md:mt-28" />
      </Container>
    </>
  );
}
