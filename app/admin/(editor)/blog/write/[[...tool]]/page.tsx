import type { Metadata } from "next";
import { NextStudio } from "next-sanity/studio";
import config from "@/sanity.config";
import { requirePermission } from "@/lib/auth/session";

// The blog editor: Sanity Studio inside the admin. Everything under /admin/blog/write
// (a post, the list, "new post") is this one page; the Studio handles its own routes.

export const metadata: Metadata = { title: "Blog editor" };

export default async function BlogEditor() {
  await requirePermission("blog");
  // The Studio sizes itself to the whole window; keep it inside the space beside the sidebar.
  return (
    <div className="h-full [&>#sanity]:h-full!">
      <NextStudio config={config} />
    </div>
  );
}
