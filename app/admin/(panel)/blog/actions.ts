"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  draftErrors,
  draftId,
  fromDocument,
  isPostId,
  publishErrors,
  statusOf,
  toDocument,
  type PostErrors,
  type PostForm,
  type PostStatus,
  type StoredPost,
} from "@/lib/blog-editor";
import { can } from "@/lib/auth/permissions";
import { getCurrentUser, type CurrentUser } from "@/lib/auth/session";
import type { Saver } from "@/lib/blog-versions";
import { BLOG_TAG } from "@/lib/data/blog";
import { deleteVersions, fingerprintOf, getVersion, prepareVersion } from "@/lib/data/blog-versions";
import { writeClient } from "@/lib/sanity/write";

// The blog editor's saves. Every action checks the Blog permission first; the Sanity token
// never leaves the server. Drafts live at `drafts.<id>` until Publish copies them live.
// A lapsed session answers with a message instead of redirecting, so a half-written post
// stays on screen: the writer signs in again in another tab and presses Try again.
// Saves, publishes and restores also keep a version in Postgres, for "Earlier versions".

export type SaveResult =
  | {
      ok: true;
      id: string;
      rev: string;
      status: PostStatus;
      liveSlug: string | null;
      savedAt: string;
      /** Only from discardChanges: the live post, which the editor goes back to. */
      form?: PostForm;
    }
  | {
      ok: false;
      reason: "conflict" | "invalid" | "error" | "signed-out";
      message: string;
      errors?: PostErrors;
    };

type Saved = Extract<SaveResult, { ok: true }>;

const SIGNED_OUT = {
  ok: false,
  reason: "signed-out",
  message: "You were signed out. Sign in again in a new tab, then come back here and press Try again.",
} as const;

/** The signed-in person, if they have the Blog permission. */
async function writer(): Promise<CurrentUser | null> {
  const user = await getCurrentUser();
  return user && can(user, "blog") ? user : null;
}

const saver = (user: CurrentUser): Saver => ({ id: user.id, name: user.name });

const CONFLICT: SaveResult = {
  ok: false,
  reason: "conflict",
  message: "Someone else saved this post after you opened it. Reload to see their version first.",
};
const UNREACHABLE: SaveResult = {
  ok: false,
  reason: "error",
  message: "Couldn't reach the blog storage. Check your connection and try again.",
};

type Revs = {
  published: { _rev: string; slug?: { current?: string } } | null;
  draft: { _rev: string } | null;
};

async function currentRevs(id: string): Promise<Revs> {
  const [published, draft] = await writeClient().fetch<[Revs["published"], Revs["draft"]]>(
    `[*[_id == $id][0]{_rev, slug}, *[_id == $draft][0]{_rev}]`,
    { id, draft: draftId(id) },
  );
  return { published, draft };
}

/** The revision the editor should have loaded: the draft if there is one, else the live post. */
const latestRev = (r: Revs) => r.draft?._rev ?? r.published?._rev ?? null;

const ok = (id: string, rev: string, status: PostStatus, liveSlug: string | null): Saved => ({
  ok: true,
  id,
  rev,
  status,
  liveSlug,
  savedAt: new Date().toISOString(),
});

function pickId(id: string | null): string | null {
  if (id === null) return randomUUID();
  return isPostId(id) ? id : null;
}

/** Saves the editor's work as a draft. The live post, if any, doesn't change. */
export async function saveDraft(
  id: string | null,
  form: PostForm,
  knownRev: string | null,
): Promise<SaveResult> {
  const user = await writer();
  if (!user) return SIGNED_OUT;
  const errors = draftErrors(form);
  if (Object.keys(errors).length)
    return { ok: false, reason: "invalid", message: "Check the highlighted fields.", errors };
  const postId = pickId(id);
  if (!postId) return UNREACHABLE;

  try {
    const revs = await currentRevs(postId);
    if (latestRev(revs) !== knownRev) return CONFLICT;
    const keep = await prepareVersion(postId, saver(user), "draft", { hasDraft: !!revs.draft });
    const saved = await writeClient().createOrReplace({ _id: draftId(postId), ...toDocument(form) });
    await keep(form);
    return ok(postId, saved._rev, statusOf(!!revs.published, true), revs.published?.slug?.current ?? null);
  } catch (error) {
    console.error("Blog editor: saving a draft failed", error);
    return UNREACHABLE;
  }
}

/** Puts the post live (or updates the live post) and clears the draft. */
export async function publishPost(
  id: string | null,
  form: PostForm,
  knownRev: string | null,
): Promise<SaveResult> {
  const user = await writer();
  if (!user) return SIGNED_OUT;
  const errors = publishErrors(form);
  if (Object.keys(errors).length) {
    return {
      ok: false,
      reason: "invalid",
      message: "A few things are missing before this can go live.",
      errors,
    };
  }
  const postId = pickId(id);
  if (!postId) return UNREACHABLE;

  try {
    const client = writeClient();
    const revs = await currentRevs(postId);
    if (latestRev(revs) !== knownRev) return CONFLICT;

    const taken = await client.fetch<number>(
      `count(*[_type == "post" && slug.current == $slug && !(_id in [$id, $draft]) && !(_id in path("versions.**"))])`,
      { slug: form.slug, id: postId, draft: draftId(postId) },
    );
    if (taken) {
      return {
        ok: false,
        reason: "invalid",
        message: "Another post already uses this web address.",
        errors: { slug: "Another post already uses this web address. Change it a little." },
      };
    }

    const keep = await prepareVersion(postId, saver(user), "published", { hasDraft: !!revs.draft });
    await client
      .transaction()
      .createOrReplace({ _id: postId, ...toDocument(form) })
      .delete(draftId(postId))
      .commit();
    // The website is refreshed by the editor through /admin/refresh-blog, not with updateTag
    // here: that would re-render the editor's page underneath the writer.
    await keep(form);
    const after = await currentRevs(postId);
    return ok(postId, after.published!._rev, "published", form.slug);
  } catch (error) {
    console.error("Blog editor: publishing failed", error);
    return UNREACHABLE;
  }
}

/** Takes the post off the website and keeps it as a draft. */
export async function unpublishPost(id: string, knownRev: string): Promise<SaveResult> {
  if (!(await writer())) return SIGNED_OUT;
  if (!isPostId(id)) return UNREACHABLE;
  try {
    const client = writeClient();
    const revs = await currentRevs(id);
    if (latestRev(revs) !== knownRev) return CONFLICT;
    if (revs.published) {
      const tx = client.transaction();
      if (!revs.draft) {
        // No draft yet: keep the live version as one, so nothing is lost.
        const live = (await client.getDocument(id))!;
        // Copy the content, not Sanity's bookkeeping (_rev, _createdAt, _updatedAt).
        const fields = Object.fromEntries(Object.entries(live).filter(([k]) => !k.startsWith("_")));
        tx.create({ ...fields, _id: draftId(id), _type: "post" });
      }
      await tx.delete(id).commit();
    }
    const after = await currentRevs(id);
    return ok(id, after.draft!._rev, "draft", null);
  } catch (error) {
    console.error("Blog editor: unpublishing failed", error);
    return UNREACHABLE;
  }
}

/** Throws away the draft of a published post: the editor goes back to what's live. */
export async function discardChanges(id: string, knownRev: string): Promise<SaveResult> {
  if (!(await writer())) return SIGNED_OUT;
  if (!isPostId(id)) return UNREACHABLE;
  try {
    const client = writeClient();
    const revs = await currentRevs(id);
    if (latestRev(revs) !== knownRev) return CONFLICT;
    const live = await client.getDocument<StoredPost & { _rev: string }>(id);
    if (!live) return UNREACHABLE;
    await client.delete(draftId(id));
    return { ...ok(id, live._rev, "published", live.slug?.current ?? null), form: fromDocument(live) };
  } catch (error) {
    console.error("Blog editor: discarding changes failed", error);
    return UNREACHABLE;
  }
}

/** Deletes the post everywhere: the live post and its draft. */
export async function deletePost(id: string): Promise<{ ok: boolean; message?: string }> {
  if (!(await writer())) return { ok: false, message: SIGNED_OUT.message };
  if (!isPostId(id)) return { ok: false, message: "That post can't be found." };
  try {
    await writeClient().transaction().delete(id).delete(draftId(id)).commit();
    updateTag(BLOG_TAG);
    await deleteVersions(id);
    return { ok: true };
  } catch (error) {
    console.error("Blog editor: deleting failed", error);
    return { ok: false, message: "Couldn't reach the blog storage. Check your connection and try again." };
  }
}

export type RestoreState = { message: string } | null;

/**
 * Puts an earlier version back in the editor as the draft, then opens the editor. The website
 * doesn't change until someone publishes. What was there before is itself a version, so a
 * restore can be undone by restoring that one.
 */
export async function restoreVersion(postId: string, versionId: string): Promise<RestoreState> {
  const user = await writer();
  if (!user) {
    return { message: "You were signed out. Sign in again in a new tab, then press Restore once more." };
  }
  if (!isPostId(postId)) return { message: "That version can't be found." };
  try {
    const version = await getVersion(postId, versionId);
    if (!version) return { message: "That version can't be found. Refresh the page." };
    const client = writeClient();
    const live = await client.getDocument<StoredPost>(postId);
    const revs = await currentRevs(postId);
    if (!revs.published && !revs.draft) return { message: "This post has been deleted." };

    const keep = await prepareVersion(postId, saver(user), "restored", {
      hasDraft: !!revs.draft,
      restoredFrom: new Date(version.savedAt),
    });
    if (live && fingerprintOf(fromDocument(live)) === version.fingerprint) {
      // It's the version on the website: no draft needed, just drop the one there is.
      await client.delete(draftId(postId));
    } else {
      await client.createOrReplace({ _id: draftId(postId), ...toDocument(version.form) });
    }
    await keep(version.form);
  } catch (error) {
    console.error("Blog history: restoring a version failed", error);
    return { message: "Couldn't reach the blog storage. Check your connection and try again." };
  }
  redirect(`/admin/blog/${postId}?restored=1`);
}

const PHOTO_TYPES = ["image/webp", "image/jpeg", "image/png"];

export type UploadResult =
  { ok: true; assetId: string; url: string; width: number; height: number } | { ok: false; message: string };

/** Stores one photo (already shrunk in the browser) in Sanity and returns its asset. */
export async function uploadPhoto(data: FormData): Promise<UploadResult> {
  if (!(await writer())) return { ok: false, message: SIGNED_OUT.message };
  const file = data.get("photo");
  if (!(file instanceof File) || !PHOTO_TYPES.includes(file.type)) {
    return { ok: false, message: "Use a JPG, PNG or WebP photo." };
  }
  if (file.size > 4 * 1024 * 1024)
    return { ok: false, message: "That photo is too large. Try a smaller one." };
  try {
    const asset = await writeClient().assets.upload("image", Buffer.from(await file.arrayBuffer()), {
      filename: file.name || "photo.webp",
      contentType: file.type,
    });
    const dims = (asset.metadata as { dimensions?: { width: number; height: number } })?.dimensions;
    return {
      ok: true,
      assetId: asset._id,
      url: asset.url,
      width: dims?.width ?? 0,
      height: dims?.height ?? 0,
    };
  } catch (error) {
    console.error("Blog editor: photo upload failed", error);
    return { ok: false, message: "The photo didn't upload. Check your connection and try again." };
  }
}
