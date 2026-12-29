import { revalidateTag } from "next/cache";
import { can } from "@/lib/auth/permissions";
import { getCurrentUser } from "@/lib/auth/session";
import { BLOG_TAG } from "@/lib/data/blog";

// The blog editor calls this after publishing or unpublishing, so the website shows the
// change on the very next visit. It's a route handler, not part of the server action, because
// expiring a tag inside an action re-renders the page that called it: the editor would be
// swapped for a fresh copy mid-sentence. (Sanity's webhook does the same a few seconds later.)

export async function POST() {
  const user = await getCurrentUser();
  if (!user || !can(user, "blog")) return Response.json({ ok: false }, { status: 401 });
  revalidateTag(BLOG_TAG, { expire: 0 });
  return Response.json({ ok: true });
}
