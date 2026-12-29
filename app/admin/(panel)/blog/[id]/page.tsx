import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostEditor } from "@/components/admin/blog/post-editor";
import { Empty, PageHead, Panel } from "@/components/admin/ui";
import { requestTime } from "@/lib/admin/now";
import { requirePermission } from "@/lib/auth/session";
import { isPostId, todayInLagos } from "@/lib/blog-editor";
import { getPostForEditing, listCategories, type EditablePost } from "@/lib/data/blog-admin";

export const metadata: Metadata = { title: "Edit post" };

/** The post, null when there's no such post, or "unreachable" when Sanity didn't answer. */
async function load(id: string): Promise<EditablePost | null | "unreachable"> {
  try {
    return await getPostForEditing(id);
  } catch (error) {
    console.error("Blog editor: could not load the post from Sanity", error);
    return "unreachable";
  }
}

export default async function EditPost({ params, searchParams }: PageProps<"/admin/blog/[id]">) {
  // Signed in first: only then ask Sanity for the post.
  const [{ id }, { restored }, , now] = await Promise.all([
    params,
    searchParams,
    requirePermission("blog"),
    requestTime(),
  ]);
  if (!isPostId(id)) notFound();
  const [post, categories] = await Promise.all([load(id), listCategories()]);
  if (post === null) notFound();
  if (post === "unreachable") {
    return (
      <>
        <PageHead title="Edit post" back={{ href: "/admin/blog", label: "All posts" }} />
        <Panel>
          <Empty>The blog storage could not be reached just now. Refresh in a minute.</Empty>
        </Panel>
      </>
    );
  }
  // A new key after Sanity changes underneath (another tab, Discard) starts the editor fresh.
  return (
    <PostEditor
      key={`${post.id}:${post.rev}`}
      post={post}
      today={todayInLagos(now)}
      categories={categories}
      restored={restored === "1"}
    />
  );
}
