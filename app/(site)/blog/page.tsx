import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Rss } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Container } from "@/components/ui/container";
import { BlogCard, PostMeta } from "@/components/blog/blog-card";
import { getPosts } from "@/lib/data/blog";

export const metadata: Metadata = {
  title: "Blog",
  description: "Stories from Akure, what is on around town, and what we are learning as hosts.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const [lead, ...rest] = await getPosts();
  return (
    <>
      <PageHeader
        eyebrow="Blog"
        title="Stories from Akure and from hosting"
        description="Places we like, what is on in Akure, and what we are learning as hosts. For practical notes on your stay, see the guides."
        action={
          <Link
            href="/blog/rss.xml"
            className="inline-flex items-center gap-2 text-[0.9375rem] underline decoration-1 underline-offset-4 hover:no-underline"
          >
            <Rss aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Follow by RSS
          </Link>
        }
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
            <p className="text-h3">The first post is on its way.</p>
            <p className="mt-3 max-w-[48ch] text-[0.9375rem] leading-[1.6] text-muted">
              Until then, the guides cover arriving and leaving, the house rules, and electricity and internet
              during your stay.
            </p>
            <Link
              href="/guides"
              className="mt-6 inline-block text-[0.9375rem] underline decoration-1 underline-offset-4 hover:no-underline"
            >
              Read the guides
            </Link>
          </div>
        )}
      </Container>
    </>
  );
}
