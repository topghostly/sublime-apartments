import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LogoMark } from "@/components/logo";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { BlogCard, PostMeta } from "@/components/blog/blog-card";
import { PostBody } from "@/components/blog/post-body";
import { ShareBar } from "@/components/blog/share-bar";
import { site } from "@/content/site";
import { postReadingMinutes, relatedPosts } from "@/lib/blog";
import { getPost, getPosts } from "@/lib/data/blog";

// Cache Components needs at least one path to check the page at build time. With no posts
// yet, this stand-in renders the not-found page and is never linked to.
const NO_POSTS = "no-posts-yet";

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: NO_POSTS }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  const image = { url: post.ogImage, width: 1200, height: 630, alt: post.cover.alt };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: site.name,
      locale: "en_NG",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      authors: [post.author],
      section: post.category,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.excerpt, images: [image] },
  };
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [post, all] = await Promise.all([slug === NO_POSTS ? undefined : getPost(slug), getPosts()]);
  if (!post) notFound();
  const more = relatedPosts(post, all, 2);
  const url = `${site.url}/blog/${post.slug}`;

  return (
    <article className="pt-28 md:pt-32">
      <Container>
        <nav aria-label="Breadcrumb" className="text-[0.875rem] text-muted">
          <Link href="/blog" className="hover:text-ink">
            Blog
          </Link>
          <span aria-hidden="true" className="px-2">
            /
          </span>
          <span aria-current="page" className="text-ink">
            {post.title}
          </span>
        </nav>
        <header className="mt-8 grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            <PostMeta post={post} />
            <h1 className="mt-4 max-w-[18ch] text-h1">{post.title}</h1>
          </div>
          <p className="max-w-[40ch] text-[0.9375rem] leading-[1.6] text-muted lg:col-span-4 lg:self-end">
            {post.excerpt}
          </p>
        </header>
        <div className="relative mt-12 aspect-[4/3] overflow-hidden bg-surface md:mt-16 md:aspect-[16/9]">
          <Image
            draggable={false}
            src={post.cover.src}
            alt={post.cover.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: post.cover.position }}
          />
        </div>

        <div className="mt-14 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-8">
          <aside className="lg:col-span-3">
            <div className="flex items-center gap-4 lg:sticky lg:top-28 lg:flex-col lg:items-start">
              <span className="grid size-14 shrink-0 place-items-center bg-surface">
                <LogoMark className="h-7 w-auto text-ink/40" />
              </span>
              <div className="text-[0.9375rem]">
                <p>{post.author}</p>
                <p className="text-muted">{postReadingMinutes(post.body)} min read</p>
              </div>
            </div>
          </aside>
          <div className="max-w-[68ch] lg:col-span-7 lg:col-start-5">
            <PostBody body={post.body} />
            <div className="mt-16 border-t border-line pt-8">
              <p className="mb-4 text-[0.9375rem] text-muted">Share this post</p>
              <ShareBar url={url} title={post.title} />
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-4 bg-surface p-6">
              <p className="mr-auto max-w-[36ch] text-[0.9375rem]">
                Planning a stay in Lekki? We are happy to help with dates and plans.
              </p>
              <Button href="/apartments" size="sm">
                See the apartments
              </Button>
            </div>
          </div>
        </div>
      </Container>

      {more.length > 0 && (
        <Container className="pt-28 pb-28 md:pt-40 md:pb-40">
          <div className="flex items-end justify-between gap-6">
            <h2 className="text-h2">More from the blog</h2>
            <Link
              href="/blog"
              className="shrink-0 text-[0.9375rem] underline decoration-1 underline-offset-4 hover:no-underline"
            >
              All posts
            </Link>
          </div>
          <div className="mt-10 grid gap-x-3 gap-y-16 md:grid-cols-2">
            {more.map((p) => (
              <BlogCard key={p.slug} post={p} />
            ))}
          </div>
        </Container>
      )}
    </article>
  );
}
