import type { Metadata } from "next";
import { PostEditor } from "@/components/admin/blog/post-editor";
import { requestTime } from "@/lib/admin/now";
import { requirePermission } from "@/lib/auth/session";
import { todayInLagos } from "@/lib/blog-editor";

export const metadata: Metadata = { title: "New post" };

export default async function NewPost() {
  const [, now] = await Promise.all([requirePermission("blog"), requestTime()]);
  return <PostEditor post={null} today={todayInLagos(now)} />;
}
