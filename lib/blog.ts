import type { BlogBlock, BlogPost } from "@/content/types";

const WORDS_PER_MINUTE = 200;

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Reading time for block content. Captions are skimmed, so they don't count. */
export function readingMinutes(blocks: BlogBlock[]): number {
  const words = blocks.reduce((total, b) => {
    switch (b._type) {
      case "paragraph":
      case "heading":
      case "quote":
        return total + countWords(b.text);
      case "list":
        return total + b.items.reduce((n, item) => n + countWords(item), 0);
      default:
        return total;
    }
  }, 0);
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

export function newestFirst(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** Same category first, then the newest of the rest. */
export function relatedPosts(post: BlogPost, all: BlogPost[], count: number): BlogPost[] {
  const others = newestFirst(all.filter((p) => p.slug !== post.slug));
  const same = others.filter((p) => p.category === post.category);
  const rest = others.filter((p) => p.category !== post.category);
  return [...same, ...rest].slice(0, count);
}

export function shareLinks(url: string, title: string) {
  const u = encodeURIComponent(url);
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
    x: `https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${u}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
  };
}

const escapeXml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/** RSS 2.0 feed of the given posts, newest first. */
export function rssXml(posts: BlogPost[], feed: { title: string; url: string; description: string }): string {
  const items = newestFirst(posts)
    .map((p) => {
      const link = `${feed.url}/blog/${p.slug}`;
      return [
        "    <item>",
        `      <title>${escapeXml(p.title)}</title>`,
        `      <link>${link}</link>`,
        `      <guid isPermaLink="true">${link}</guid>`,
        `      <description>${escapeXml(p.excerpt)}</description>`,
        `      <category>${escapeXml(p.category)}</category>`,
        `      <pubDate>${new Date(`${p.publishedAt}T00:00:00Z`).toUTCString()}</pubDate>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(feed.title)}</title>`,
    `    <link>${feed.url}/blog</link>`,
    `    <description>${escapeXml(feed.description)}</description>`,
    "    <language>en-NG</language>",
    `    <atom:link href="${feed.url}/blog/rss.xml" rel="self" type="application/rss+xml" />`,
    items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}
