import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { VersionPreview } from "@/components/admin/blog/version-preview";
import { Empty, PageHead, Panel } from "@/components/admin/ui";
import { requestTime } from "@/lib/admin/now";
import { requirePermission } from "@/lib/auth/session";
import { isPostId, type PostForm } from "@/lib/blog-editor";
import { versionDay, versionLabel, versionTime } from "@/lib/blog-versions";
import { getPostStates } from "@/lib/data/blog-admin";
import { fingerprintOf, getVersion, listVersions, type VersionSummary } from "@/lib/data/blog-versions";

export const metadata: Metadata = { title: "Earlier versions" };

type Loaded = {
  current: PostForm;
  live: PostForm | null;
  versions: VersionSummary[];
};

/** The post and its versions, null when there's no such post, or "unreachable". */
async function load(id: string): Promise<Loaded | null | "unreachable"> {
  try {
    const [states, versions] = await Promise.all([getPostStates(id), listVersions(id)]);
    return states && { ...states, versions };
  } catch (error) {
    console.error("Blog history: could not load the versions", error);
    return "unreachable";
  }
}

/** "Today" and "Yesterday" mid-sentence. */
const dayPhrase = (at: Date, now: Date) =>
  versionDay(at, now).replace(/^(Today|Yesterday)$/, (d) => d.toLowerCase());

/** Who saved it, in words. */
function byline(v: VersionSummary, now: Date): string {
  if (v.kind === "restored" && v.restoredFrom) {
    const from = new Date(v.restoredFrom);
    const who = v.savedByName ? `By ${v.savedByName}` : "Restored";
    return `${who}, from the version of ${dayPhrase(from, now)} at ${versionTime(from)}`;
  }
  const who = v.savedByName ? `by ${v.savedByName}` : "outside this editor";
  return v.kind === "published" ? `Published ${who}` : `Saved ${who}`;
}

export default async function PostHistory({ params, searchParams }: PageProps<"/admin/blog/[id]/history">) {
  // Signed in first: only then ask Sanity and the database for the post.
  const [{ id }, { v }, , now] = await Promise.all([
    params,
    searchParams,
    requirePermission("blog"),
    requestTime(),
  ]);
  if (!isPostId(id)) notFound();
  const data = await load(id);
  if (data === null) notFound();

  const back = { href: `/admin/blog/${id}`, label: "Back to the post" };
  if (data === "unreachable") {
    return (
      <>
        <PageHead title="Earlier versions" back={back} />
        <Panel>
          <Empty>The versions could not be loaded just now. Refresh in a minute.</Empty>
        </Panel>
      </>
    );
  }

  const { current, live, versions } = data;
  const title = current.title.trim() || "Untitled post";
  const head = (
    <PageHead
      title="Earlier versions"
      description={
        <>
          Every editing session and every publish of <span className="text-ink">{title}</span> is kept here,
          with who made it.
        </>
      }
      back={back}
    />
  );

  if (versions.length === 0) {
    return (
      <>
        {head}
        <Panel>
          <Empty>
            No earlier versions yet. The next time this post is saved, its current version is kept here first.
          </Empty>
        </Panel>
      </>
    );
  }

  // Which versions match the editor and the website. The newest match wins.
  const currentPrint = fingerprintOf(current);
  const livePrint = live ? fingerprintOf(live) : null;
  const inEditorId = versions.find((x) => x.fingerprint === currentPrint)?.id ?? null;
  const onWebsiteId = livePrint ? (versions.find((x) => x.fingerprint === livePrint)?.id ?? null) : null;

  const picked = typeof v === "string" ? versions.find((x) => x.id === v) : undefined;
  const shown = picked ?? versions[0];
  const version = await getVersion(id, shown.id).catch(() => null);

  // Grouped by day, newest first.
  const days: { day: string; items: VersionSummary[] }[] = [];
  for (const x of versions) {
    const day = versionDay(new Date(x.savedAt), now);
    if (days.at(-1)?.day !== day) days.push({ day, items: [] });
    days.at(-1)!.items.push(x);
  }

  const shownAt = new Date(shown.savedAt);
  const heading = `${versionLabel(shown.kind)}, ${dayPhrase(shownAt, now)} at ${versionTime(shownAt)}`;

  return (
    <>
      {head}
      <div className="lg:grid lg:grid-cols-[19rem_minmax(0,1fr)] lg:items-start lg:gap-10 xl:gap-14">
        {/* On a phone the list and the preview take turns: picking a version opens it. */}
        <nav
          aria-label="Versions"
          className={`bg-paper shadow-[inset_0_0_0_1px_var(--color-line)] lg:sticky lg:top-8 lg:max-h-[calc(100dvh-4rem)] lg:overflow-y-auto ${picked ? "max-lg:hidden" : ""}`}
        >
          {days.map(({ day, items }) => (
            <div key={day}>
              <h2 className="sticky top-0 z-10 border-b border-line bg-surface px-5 py-2 text-[0.8125rem] text-muted">
                {day}
              </h2>
              <ul className="divide-y divide-line">
                {items.map((x) => {
                  const selected = x.id === shown.id;
                  const oldTitle = x.title.trim() && x.title.trim() !== current.title.trim() ? x.title : null;
                  return (
                    <li key={x.id}>
                      <Link
                        href={`/admin/blog/${id}/history?v=${x.id}`}
                        aria-current={selected ? "true" : undefined}
                        className={`block px-5 py-3.5 hover:bg-surface/60 ${selected ? "lg:bg-surface lg:shadow-[inset_2px_0_0_var(--color-ink)]" : ""}`}
                      >
                        <span className="flex items-baseline justify-between gap-3 text-[0.9375rem]">
                          {versionLabel(x.kind)}
                          <span className="text-[0.8125rem] text-muted tabular-nums">
                            {versionTime(new Date(x.savedAt))}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[0.8125rem] text-muted">
                          {byline(x, now)}
                        </span>
                        {oldTitle && (
                          <span className="mt-0.5 block truncate text-[0.8125rem] text-muted">
                            Titled &ldquo;{oldTitle}&rdquo;
                          </span>
                        )}
                        {(x.id === inEditorId || x.id === onWebsiteId) && (
                          <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem]">
                            {x.id === inEditorId && (
                              <span className="inline-flex items-center gap-1.5">
                                <span aria-hidden="true" className="size-1.5 rounded-full bg-ink" />
                                In the editor now
                              </span>
                            )}
                            {x.id === onWebsiteId && (
                              <span className="inline-flex items-center gap-1.5 text-ok">
                                <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                                On the website
                              </span>
                            )}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className={picked ? "" : "max-lg:hidden"}>
          <Link
            href={`/admin/blog/${id}/history`}
            className="mb-6 inline-flex items-center gap-2 text-[0.875rem] text-muted hover:text-ink lg:hidden"
          >
            <ArrowLeft aria-hidden="true" strokeWidth={1.5} className="size-4" />
            All versions
          </Link>
          {version ? (
            <VersionPreview
              key={version.id}
              postId={id}
              versionId={version.id}
              form={version.form}
              heading={heading}
              byline={byline(version, now)}
              inEditor={version.id === inEditorId}
              onWebsite={version.id === onWebsiteId}
              hasChanges={!!live && currentPrint !== livePrint}
            />
          ) : (
            <Panel>
              <Empty>This version could not be loaded just now. Refresh in a minute.</Empty>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
