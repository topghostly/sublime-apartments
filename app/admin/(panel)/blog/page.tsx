import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, PenLine } from "lucide-react";
import { Empty, PageHead, Panel, StatusPill } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import type { BlogPost } from "@/content/types";
import { requestTime } from "@/lib/admin/now";
import { requirePermission } from "@/lib/auth/session";
import { fetchPosts } from "@/lib/data/blog";
import { postDate } from "@/lib/format";
import { studioLinks } from "@/lib/sanity/config";

export const metadata: Metadata = { title: "Blog" };

/** Published posts, or null when Sanity can't be reached, so the page still opens. */
async function posts(): Promise<BlogPost[] | null> {
  try {
    return await fetchPosts();
  } catch (error) {
    console.error("Blog admin: could not load posts from Sanity", error);
    return null;
  }
}

const steps = [
  {
    title: "Write",
    text: "Press Write a post. The first time on a device, the editor asks you to sign in with Google.",
  },
  {
    title: "Add the details",
    text: "A title, a short summary, a cover photo and a category. Press Generate for the web address.",
  },
  {
    title: "Publish",
    text: "Press Publish at the bottom. The post is on the website within seconds, ready to share.",
  },
];

export default async function BlogAdmin() {
  // Signed in first: only then ask Sanity for the posts.
  await Promise.all([requirePermission("blog"), requestTime()]);
  const list = await posts();
  return (
    <>
      <PageHead
        title="Blog"
        description="Write, edit and publish posts in the blog editor. Drafts stay there until you press Publish."
        actions={
          <Button href={studioLinks.newPost} icon={PenLine} size="sm">
            Write a post
          </Button>
        }
      />

      <ol className="mb-6 grid gap-px bg-line shadow-[inset_0_0_0_1px_var(--color-line)] md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="bg-paper p-5 md:p-6">
            <p className="text-[0.8125rem] text-muted tabular-nums">Step {i + 1}</p>
            <p className="mt-1 text-[1.0625rem] font-medium">{s.title}</p>
            <p className="mt-2 text-[0.9375rem] leading-[1.6] text-muted">{s.text}</p>
          </li>
        ))}
      </ol>

      <Panel
        flush
        title={list ? `${list.length} published ${list.length === 1 ? "post" : "posts"}` : "Posts"}
        action={
          <a
            href={studioLinks.allPosts}
            className="inline-flex items-center gap-1 text-[0.875rem] text-muted hover:text-ink"
          >
            Drafts and all posts
          </a>
        }
      >
        {list === null ? (
          <div className="px-5 md:px-6">
            <Empty>The blog editor could not be reached just now. Refresh in a minute.</Empty>
          </div>
        ) : list.length === 0 ? (
          <div className="px-5 md:px-6">
            <Empty>No posts yet. The first one you publish shows here and on the website.</Empty>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {list.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4 md:px-6"
              >
                <div className="min-w-0">
                  <p className="truncate text-[0.9375rem]">{p.title}</p>
                  <p className="text-[0.8125rem] text-muted">
                    {p.category}, {postDate(p.publishedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-6">
                  <StatusPill status="Published" />
                  <a
                    href={studioLinks.editPost(p.id)}
                    className="inline-flex items-center gap-1 text-[0.875rem] text-muted hover:text-ink"
                  >
                    Edit
                    <PenLine aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
                  </a>
                  <Link
                    href={`/blog/${p.slug}`}
                    className="inline-flex items-center gap-1 text-[0.875rem] text-muted hover:text-ink"
                  >
                    View
                    <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
