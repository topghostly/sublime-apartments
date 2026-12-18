import type { MetadataRoute } from "next";
import { apartments } from "@/content/apartments";
import { blogPosts } from "@/content/blog";
import { guides } from "@/content/guides";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/apartments", "/guides", "/blog", "/about", "/contact"].map((p) => ({
    url: `${site.url}${p}`,
  }));
  return [
    ...pages,
    ...apartments.map((a) => ({ url: `${site.url}/apartments/${a.slug}` })),
    ...guides.map((g) => ({ url: `${site.url}/guides/${g.slug}` })),
    ...blogPosts.map((p) => ({ url: `${site.url}/blog/${p.slug}`, lastModified: p.publishedAt })),
  ];
}
