import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { BlogArticle, BlogPost } from "@/content/types";
import { relatedPosts } from "@/lib/blog";
import { client, pageClient, showDrafts } from "@/lib/sanity/client";
import { focalPoint, ogPhotoSrc, photoSrc } from "@/lib/sanity/image";
import { POST_QUERY, POSTS_QUERY } from "@/lib/sanity/queries";
import type { POSTS_QUERY_RESULT } from "@/sanity.types";

// Blog posts from Sanity, cached and tagged. Publishing in the Studio calls the webhook at
// app/api/revalidate/blog, which expires BLOG_TAG so the site updates within seconds.
// The hourly cache life is only a fallback in case a webhook call is missed.

export const BLOG_TAG = "blog";

// Changing a draft does not call the webhook, so where drafts show the pages check again sooner.
function setCacheLife() {
  if (showDrafts) cacheLife("minutes");
  else cacheLife("hours");
}

type Row = POSTS_QUERY_RESULT[number];

// The editor won't publish a post without these, but a draft (see showDrafts) or a post saved
// before that rule can lack them: leave it out rather than show a broken one.
const ready = (r: Row) => !!r.cover?.asset && !!r.title && !!r.publishedAt;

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
export async function fetchPosts(from = client): Promise<BlogPost[]> {
  const rows = await from.fetch(POSTS_QUERY);
  return rows.filter(ready).map(toPost);
}

/** Every published post, newest first, as the website shows them. */
export async function getPosts(): Promise<BlogPost[]> {
  "use cache";
  cacheTag(BLOG_TAG);
  setCacheLife();
  return fetchPosts(pageClient);
}

export async function getPost(slug: string): Promise<BlogArticle | undefined> {
  "use cache";
  cacheTag(BLOG_TAG);
  setCacheLife();
  const row = await pageClient.fetch(POST_QUERY, { slug });
  if (!row || !ready(row)) return undefined;
  return { ...toPost(row), body: row.body ?? [], ogImage: ogPhotoSrc(row.cover) };
}

/**
 * The two posts to read after this one. Cached by post rather than worked out on the page from
 * getPosts: on a page whose address varies, Next keeps cached data that doesn't depend on the
 * address with the page's shell, and the first visitor after a change would see the old list.
 */
export async function getMorePosts(slug: string, category: string): Promise<BlogPost[]> {
  "use cache";
  cacheTag(BLOG_TAG);
  setCacheLife();
  return relatedPosts({ slug, category }, await fetchPosts(pageClient), 2);
}
