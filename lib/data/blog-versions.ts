import "server-only";
import { createHash } from "node:crypto";
import { and, desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { draftId, fromDocument, type PostForm, type StoredPost } from "@/lib/blog-editor";
import {
  continuesSession,
  normaliseForm,
  stableJson,
  type Saver,
  type VersionKind,
} from "@/lib/blog-versions";
import { writeClient } from "@/lib/sanity/write";

// Earlier versions of blog posts, kept in Postgres. Recording a version never stops a save:
// if the database can't be reached the post still saves, and the miss is logged.

const t = schema.postVersions;

/** SHA-256 of the form as Sanity would store it. */
export const fingerprintOf = (form: PostForm) =>
  createHash("sha256")
    .update(stableJson(normaliseForm(form)))
    .digest("hex");

const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

export type VersionSummary = {
  id: string;
  kind: VersionKind;
  savedByName: string | null;
  /** ISO time. */
  restoredFrom: string | null;
  /** When it was last saved. ISO time. */
  savedAt: string;
  title: string;
  fingerprint: string;
};

const summary = {
  id: t.id,
  kind: t.kind,
  savedByName: t.savedByName,
  restoredFrom: t.restoredFrom,
  savedAt: t.updatedAt,
  title: sql<string>`coalesce(${t.form}->>'title', '')`,
  fingerprint: t.fingerprint,
};

const toSummary = (r: {
  id: string;
  kind: VersionKind;
  savedByName: string | null;
  restoredFrom: Date | null;
  savedAt: Date;
  title: string;
  fingerprint: string;
}): VersionSummary => ({
  ...r,
  restoredFrom: r.restoredFrom?.toISOString() ?? null,
  savedAt: r.savedAt.toISOString(),
});

/** A post's versions, newest first. The list stops at 200; older ones stay stored. */
export async function listVersions(postId: string): Promise<VersionSummary[]> {
  const rows = await db
    .select(summary)
    .from(t)
    .where(eq(t.postId, postId))
    .orderBy(desc(t.updatedAt))
    .limit(200);
  return rows.map(toSummary);
}

/** One version with its content, or null when it isn't one of this post's. */
export async function getVersion(
  postId: string,
  versionId: string,
): Promise<(VersionSummary & { form: PostForm }) | null> {
  if (!isUuid(versionId)) return null;
  const [row] = await db
    .select({ ...summary, form: t.form })
    .from(t)
    .where(and(eq(t.id, versionId), eq(t.postId, postId)))
    .limit(1);
  return row ? { ...toSummary(row), form: row.form } : null;
}

type Current = StoredPost & { _id: string; _updatedAt: string };

/**
 * Call before a save changes the post in Sanity. When the save starts a new version, it first
 * notes the post as it is now if no version has that content yet: posts written before history
 * began, or changed outside this editor. Returns the function that records the save; neither
 * throws.
 */
export async function prepareVersion(
  postId: string,
  who: Saver,
  kind: VersionKind,
  { hasDraft, restoredFrom }: { hasDraft: boolean; restoredFrom?: Date },
): Promise<(form: PostForm) => Promise<void>> {
  try {
    const [latest] = await db
      .select({
        id: t.id,
        kind: t.kind,
        savedBy: t.savedBy,
        savedByName: t.savedByName,
        createdAt: t.createdAt,
        updatedAt: t.updatedAt,
        fingerprint: t.fingerprint,
      })
      .from(t)
      .where(eq(t.postId, postId))
      .orderBy(desc(t.updatedAt))
      .limit(1);

    if (continuesSession(latest, who, kind, new Date(), hasDraft)) {
      return (form) =>
        record(async () => {
          await db
            .update(t)
            .set({
              kind,
              form: normaliseForm(form),
              fingerprint: fingerprintOf(form),
              savedByName: who.name,
              updatedAt: new Date(),
            })
            .where(eq(t.id, latest.id));
        });
    }

    const [published, draft] = await writeClient().fetch<[Current | null, Current | null]>(
      `[*[_id == $id][0]{_id, _updatedAt, title, slug, excerpt, category, publishedAt, author, cover, body},
        *[_id == $draft][0]{_id, _updatedAt, title, slug, excerpt, category, publishedAt, author, cover, body}]`,
      { id: postId, draft: draftId(postId) },
    );
    const now = draft ?? published;
    if (now) {
      const form = fromDocument(now);
      const fingerprint = fingerprintOf(form);
      // Any version will do, not only the latest: after Discard, the post is back to the
      // published version, which history already has.
      const [known] =
        fingerprint === latest?.fingerprint
          ? [true]
          : await db
              .select({ id: t.id })
              .from(t)
              .where(and(eq(t.postId, postId), eq(t.fingerprint, fingerprint)))
              .limit(1);
      if (!known) {
        const at = new Date(now._updatedAt);
        await db.insert(t).values({
          postId,
          kind: draft ? "draft" : "published",
          form: normaliseForm(form),
          fingerprint,
          savedBy: null,
          savedByName: null,
          createdAt: at,
          updatedAt: at,
        });
      }
    }

    return (form) =>
      record(async () => {
        await db.insert(t).values({
          postId,
          kind,
          form: normaliseForm(form),
          fingerprint: fingerprintOf(form),
          savedBy: who.id,
          savedByName: who.name,
          restoredFrom: restoredFrom ?? null,
        });
      });
  } catch (error) {
    console.error("Blog history: could not prepare a version", error);
    return async () => {};
  }
}

async function record(write: () => Promise<void>) {
  try {
    await write();
  } catch (error) {
    console.error("Blog history: could not record a version", error);
  }
}

/** Deleting a post deletes its history too. */
export async function deleteVersions(postId: string) {
  await record(async () => {
    await db.delete(t).where(eq(t.postId, postId));
  });
}
