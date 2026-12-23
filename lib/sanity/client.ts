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
