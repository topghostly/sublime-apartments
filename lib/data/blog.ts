import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { BlogArticle, BlogPost } from "@/content/types";
import { client } from "@/lib/sanity/client";
import { focalPoint, ogPhotoSrc, photoSrc } from "@/lib/sanity/image";
import { POST_QUERY, POSTS_QUERY } from "@/lib/sanity/queries";
import type { POSTS_QUERY_RESULT } from "@/sanity.types";

// Blog posts from Sanity, cached and tagged. Publishing in the Studio calls the webhook at
// app/api/revalidate/blog, which expires BLOG_TAG so the site updates within seconds.
// The hourly cache life is only a fallback in case a webhook call is missed.

export const BLOG_TAG = "blog";

type Row = POSTS_QUERY_RESULT[number];

// The Studio won't publish a post without a cover, but a post saved before that rule
// would have none: leave it out rather than show a broken image.
const hasCover = (r: Row) => !!r.cover?.asset;

function toPost(r: Row): BlogPost {
  return {
    id: r._id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    cover: { src: photoSrc(r.cover), alt: r.cover.alt, position: focalPoint(r.cover.hotspot, r.cover.crop) },
    publishedAt: r.publishedAt,
    author: r.author,
    category: r.category,
  };
}

/** Every published post, newest first. Fresh on each call: for the admin. */
export async function fetchPosts(): Promise<BlogPost[]> {
  const rows = await client.fetch(POSTS_QUERY);
  return rows.filter(hasCover).map(toPost);
}

/** Every published post, newest first, as the website shows them. */
export async function getPosts(): Promise<BlogPost[]> {
  "use cache";
  cacheTag(BLOG_TAG);
  cacheLife("hours");
  return fetchPosts();
}

export async function getPost(slug: string): Promise<BlogArticle | undefined> {
  "use cache";
  cacheTag(BLOG_TAG);
  cacheLife("hours");
  const row = await client.fetch(POST_QUERY, { slug });
  if (!row || !hasCover(row)) return undefined;
  return { ...toPost(row), body: row.body ?? [], ogImage: ogPhotoSrc(row.cover) };
}
