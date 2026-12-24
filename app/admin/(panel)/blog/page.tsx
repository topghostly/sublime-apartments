import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ImageOff, PenLine } from "lucide-react";
import { Empty, PageHead, Panel, StatusPill } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { requestTime } from "@/lib/admin/now";
import { requirePermission } from "@/lib/auth/session";
import { savedAgo, STATUS_LABEL } from "@/lib/blog-editor";
import { listPostsForAdmin, type AdminPost } from "@/lib/data/blog-admin";
import { postDate } from "@/lib/format";
import { photoSrc } from "@/lib/sanity/image";

export const metadata: Metadata = { title: "Blog" };

/** Every post, drafts included, or null when Sanity can't be reached, so the page still opens. */
async function posts(): Promise<AdminPost[] | null> {
  try {
    return await listPostsForAdmin();
  } catch (error) {
    console.error("Blog admin: could not load posts from Sanity", error);
    return null;
  }
}

export default async function BlogAdmin() {
  // Signed in first: only then ask Sanity for the posts.
  const [, now] = await Promise.all([requirePermission("blog"), requestTime()]);
  const list = await posts();
  const live = list?.filter((p) => p.status !== "draft").length ?? 0;
  const drafts = (list?.length ?? 0) - live;

  return (
    <>
      <PageHead
        title="Blog"
        description="Write posts here. Your writing saves as a draft while you type; nothing changes on the website until you press Publish."
        actions={
          <Button href="/admin/blog/new" icon={PenLine} size="sm">
            Write a post
          </Button>
        }
      />

      <Panel
        flush
        title={
          list && list.length > 0
            ? [live && `${live} on the website`, drafts && `${drafts} ${drafts === 1 ? "draft" : "drafts"}`]
                .filter(Boolean)
                .join(", ")
            : "Posts"
        }
      >
        {list === null ? (
          <div className="px-5 md:px-6">
            <Empty>The blog storage could not be reached just now. Refresh in a minute.</Empty>
          </div>
        ) : list.length === 0 ? (
          <div className="flex flex-col items-start gap-5 px-5 py-8 md:px-6">
            <p className="max-w-[48ch] text-[0.9375rem] leading-[1.6] text-muted">
              No posts yet. Write the first one: a title, a short summary, a cover photo and the post itself.
              You can come back to it as often as you like before publishing.
            </p>
            <Button href="/admin/blog/new" icon={PenLine} size="sm" variant="outline">
              Write the first post
            </Button>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {list.map((p) => (
              <li
                key={p.id}
                className="group relative flex items-center gap-4 px-5 py-4 hover:bg-surface/60 md:px-6"
              >
                <div className="relative aspect-[4/3] w-16 shrink-0 overflow-hidden bg-surface-2 md:w-20">
                  {p.coverRef ? (
                    <Image
                      src={photoSrc({ asset: { _ref: p.coverRef } }, 240)}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <ImageOff
                      aria-hidden="true"
                      strokeWidth={1.25}
                      className="absolute inset-0 m-auto size-5 text-muted/60"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/admin/blog/${p.id}`}
                    className="block truncate text-[0.9375rem] group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4 after:absolute after:inset-0"
                  >
                    {p.title}
                  </Link>
                  <p className="mt-0.5 truncate text-[0.8125rem] text-muted">
                    {[p.category, p.publishedAt && postDate(p.publishedAt)].filter(Boolean).join(", ") ||
                      "No details yet"}
                    <span className="max-sm:hidden">
                      {" · "}Edited {savedAgo(Date.parse(p.updatedAt), now.getTime())}
                    </span>
                  </p>
                  <div className="mt-1.5 sm:hidden">
                    <StatusPill status={STATUS_LABEL[p.status]} />
                  </div>
                </div>
                <div className="hidden shrink-0 items-center gap-6 sm:flex">
                  <StatusPill status={STATUS_LABEL[p.status]} />
                  {p.liveSlug ? (
                    <a
                      href={`/blog/${p.liveSlug}`}
                      target="_blank"
                      className="relative z-10 inline-flex w-14 items-center gap-1 text-[0.875rem] text-muted hover:text-ink"
                    >
                      View
                      <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
                    </a>
                  ) : (
                    <span aria-hidden="true" className="w-14" />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
