import "server-only";
import { createClient } from "@sanity/client";
import { sanity } from "./config";

// Published posts only, no token. Not through Sanity's CDN: every read already sits behind
// Next's cache (lib/data/blog.ts), and the publish webhook needs the fresh copy straight away.
export const client = createClient({
  ...sanity,
  useCdn: false,
  perspective: "published",
});

/**
 * What the website's pages read. On a developer's computer and on preview links, drafts show as
 * if they were published, so a new post can be checked before anyone else sees it. The live site
 * only ever reads published posts.
 */
export const showDrafts =
  !!process.env.SANITY_WRITE_TOKEN &&
  (process.env.NODE_ENV === "development" || process.env.VERCEL_ENV === "preview");

export const pageClient = showDrafts
  ? client.withConfig({ perspective: "drafts", token: process.env.SANITY_WRITE_TOKEN })
  : client;
