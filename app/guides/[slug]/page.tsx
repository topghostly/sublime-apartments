import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { PostCard } from "@/components/guides/post-card";
import { Button } from "@/components/ui/button";
import { getPost, posts } from "@/content/posts";
import { formatDate } from "@/lib/format";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { type: "article", images: [{ url: post.cover.src }] },
  };
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const more = posts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <article className="pt-28 md:pt-32">
      <Container>
        <nav aria-label="Breadcrumb" className="text-[0.875rem] text-muted">
          <Link href="/guides" className="hover:text-ink">Guides</Link>
          <span aria-hidden="true" className="px-2">/</span>
          <span aria-current="page" className="text-ink">{post.title}</span>
        </nav>
        <header className="mt-8 grid gap-6 lg:grid-cols-12 lg:gap-8">
          <h1 className="text-h1 max-w-[16ch] lg:col-span-8">{post.title}</h1>
          <div className="flex flex-col justify-end gap-3 lg:col-span-4">
            <p className="max-w-[40ch] text-[0.9375rem] leading-[1.6] text-muted">{post.excerpt}</p>
            <p className="text-[0.875rem] text-muted">
              {formatDate(post.date, { year: true }).replace(/^\w+ /, "")}, {post.readMinutes} min read
            </p>
          </div>
        </header>
        <div className="relative mt-12 aspect-[16/9] overflow-hidden bg-surface md:mt-16">
          <Image src={post.cover.src} alt={post.cover.alt} fill priority sizes="100vw" className="object-cover" />
        </div>

        <div className="mx-auto mt-14 max-w-[68ch] md:mt-20">
          {post.body.map((block, i) => (
            <section key={i} className="mt-10 first:mt-0">
              {block.heading && <h2 className="text-h3 mb-4">{block.heading}</h2>}
              <p className={`leading-[1.7] text-ink/85 ${i === 0 ? "text-lead text-ink" : "text-[1.0625rem]"}`}>{block.text}</p>
            </section>
          ))}
          <div className="mt-14 flex flex-wrap items-center gap-4 border-t border-line pt-8">
            <p className="text-[0.9375rem] text-muted">Staying with us and want a hand with plans?</p>
            <Button href="/contact" variant="outline" size="sm">Ask the host</Button>
          </div>
        </div>
      </Container>

      <Container className="pb-28 pt-28 md:pb-40 md:pt-40">
        <h2 className="text-h2">More guides</h2>
        <div className="mt-10 grid gap-12 md:grid-cols-3 md:gap-3">
          {more.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      </Container>
    </article>
  );
}
