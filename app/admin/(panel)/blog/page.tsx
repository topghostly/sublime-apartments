import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, PenLine } from "lucide-react";
import { PageHead, Panel, StatusPill } from "@/components/admin/ui";
import { LogoMark } from "@/components/logo";
import { blogPosts } from "@/content/blog";
import { requestTime } from "@/lib/admin/now";
import { requirePermission } from "@/lib/auth/session";
import { postDate } from "@/lib/format";

export const metadata: Metadata = { title: "Blog" };

export default async function BlogAdmin() {
  await Promise.all([requirePermission("blog"), requestTime()]);
  return (
    <>
      <PageHead
        title="Blog"
        description="Posts are written in the blog editor. Published posts appear on the website within a minute."
        actions={
          <span
            aria-disabled="true"
            title="Opens once the blog editor (Sanity) is connected"
            className="inline-flex h-10 cursor-not-allowed items-center gap-2 rounded-[2px] bg-ink px-4 text-[0.9375rem] font-medium text-paper opacity-40"
          >
            <PenLine aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Write a post
          </span>
        }
      />
      <div className="mb-6 flex items-start justify-between gap-6 bg-paper p-5 shadow-[inset_0_0_0_1px_var(--color-line)] md:p-6">
        <div>
          <p className="text-[1.0625rem] font-medium">The editor opens here once it is connected</p>
          <p className="mt-2 max-w-[62ch] text-[0.9375rem] leading-[1.6] text-muted">
            Writing happens in Sanity Studio at /admin/studio: headings, photos, quotes and a preview before
            publishing. Whoever writes gets their own free login there.
          </p>
        </div>
        <LogoMark className="hidden h-10 w-auto shrink-0 text-ink/15 sm:block" />
      </div>
      <Panel flush title={`${blogPosts.length} posts`}>
        <ul className="divide-y divide-line">
          {blogPosts.map((p) => (
            <li
              key={p.slug}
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
      </Panel>
    </>
  );
}
