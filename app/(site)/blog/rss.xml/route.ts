import { site } from "@/content/site";
import { rssXml } from "@/lib/blog";
import { getPosts } from "@/lib/data/blog";

// Prerendered, and refreshed with the blog when a post is published (lib/data/blog.ts).
export async function GET() {
  const xml = rssXml(await getPosts(), {
    title: `${site.name} blog`,
    url: site.url,
    description: "Stories from Akure, what is on around town, and what we are learning as hosts.",
  });
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
