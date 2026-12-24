import "server-only";
import { createClient } from "@sanity/client";
import { sanity } from "./config";

// Writes for the admin's blog editor, with an Editor-role token (SANITY_WRITE_TOKEN). The
// token stays on the server: only server actions and server pages import this file.
// "raw" sees drafts and published posts side by side.

let client: ReturnType<typeof createClient> | undefined;

export function writeClient() {
  const token = process.env.SANITY_WRITE_TOKEN;
  if (!token) throw new Error("SANITY_WRITE_TOKEN is not set: the blog editor can't save.");
  return (client ??= createClient({ ...sanity, token, useCdn: false, perspective: "raw" }));
}
