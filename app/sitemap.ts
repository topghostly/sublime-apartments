import type { MetadataRoute } from "next";
import { apartments } from "@/content/apartments";
import { posts } from "@/content/posts";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/apartments", "/guides", "/about", "/contact"].map((p) => ({ url: `${site.url}${p}` }));
  return [
    ...pages,
    ...apartments.map((a) => ({ url: `${site.url}/apartments/${a.slug}` })),
    ...posts.map((p) => ({ url: `${site.url}/guides/${p.slug}`, lastModified: p.date })),
  ];
}
