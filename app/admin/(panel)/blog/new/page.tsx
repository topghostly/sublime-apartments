import type { Metadata } from "next";
import { PostEditor } from "@/components/admin/blog/post-editor";
import { requestTime } from "@/lib/admin/now";
import { requirePermission } from "@/lib/auth/session";
import { todayInLagos } from "@/lib/blog-editor";
import { listCategories } from "@/lib/data/blog-admin";

export const metadata: Metadata = { title: "New post" };

export default async function NewPost() {
  const [, now] = await Promise.all([requirePermission("blog"), requestTime()]);
  // Signed in first: only then ask Sanity which categories the posts use.
  const categories = await listCategories();
  return <PostEditor post={null} today={todayInLagos(now)} categories={categories} />;
}
