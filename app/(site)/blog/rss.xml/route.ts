import { blogPosts } from "@/content/blog";
import { site } from "@/content/site";
import { rssXml } from "@/lib/blog";

// Prerendered at build: the feed only changes when the posts do.
export function GET() {
  const xml = rssXml(blogPosts, {
    title: `${site.name} blog`,
    url: site.url,
    description: "Stories from Lekki, what is on in Lagos, and what we are learning as hosts.",
  });
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
