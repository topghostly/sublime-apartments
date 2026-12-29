import "server-only";
import {
  baseId,
  draftId,
  fromDocument,
  isDraftId,
  rankCategories,
  STARTER_CATEGORIES,
  statusOf,
  type PostForm,
  type PostStatus,
  type StoredPost,
} from "@/lib/blog-editor";
import { writeClient } from "@/lib/sanity/write";

// The admin's view of the blog: drafts and published posts, fresh on every request.

export type AdminPost = {
  id: string;
  title: string;
  /** The address on the website, null while it's only a draft. */
  liveSlug: string | null;
  category: string;
  publishedAt: string;
  status: PostStatus;
  /** When anyone last saved it, draft or live. ISO time. */
  updatedAt: string;
  coverRef: string | null;
};

type Row = StoredPost & { _id: string; _updatedAt: string; _rev: string };

const FIELDS = `_id, _updatedAt, _rev, title, slug, excerpt, category, publishedAt, author, cover, body`;

/** Every post, drafts included, most recently saved first. */
export async function listPostsForAdmin(): Promise<AdminPost[]> {
  const rows = await writeClient().fetch<Row[]>(
    `*[_type == "post" && !(_id in path("versions.**"))]{_id, _updatedAt, title, slug, category, publishedAt, cover}`,
  );
  const byId = new Map<string, { published?: Row; draft?: Row }>();
  for (const r of rows) {
    const id = baseId(r._id);
    const entry = byId.get(id) ?? {};
    if (isDraftId(r._id)) entry.draft = r;
    else entry.published = r;
    byId.set(id, entry);
  }
  return [...byId.entries()]
    .map(([id, { published, draft }]) => {
      // What the writer sees is the draft when there is one: it has their latest changes.
      const shown = (draft ?? published)!;
      return {
        id,
        title: shown.title?.trim() || "Untitled post",
        liveSlug: published?.slug?.current ?? null,
        category: shown.category ?? "",
        publishedAt: shown.publishedAt ?? "",
        status: statusOf(!!published, !!draft),
        updatedAt: [published?._updatedAt, draft?._updatedAt].filter(Boolean).sort().at(-1)!,
        coverRef: shown.cover?.asset?._ref ?? null,
      };
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export type EditablePost = {
  id: string;
  form: PostForm;
  status: PostStatus;
  /** Revision of the copy the editor opened, to notice someone else's save in between. */
  rev: string;
  /** The live slug, for the "View on website" link. Null until published. */
  liveSlug: string | null;
  updatedAt: string;
};

/** A post as the editor opens it: the draft if there is one, otherwise the live post. */
export async function getPostForEditing(id: string): Promise<EditablePost | null> {
  const [published, draft] = await writeClient().fetch<[Row | null, Row | null]>(
    `[*[_id == $id][0]{${FIELDS}}, *[_id == $draft][0]{${FIELDS}}]`,
    { id, draft: draftId(id) },
  );
  const shown = draft ?? published;
  if (!shown) return null;
  return {
    id,
    form: fromDocument(shown),
    status: statusOf(!!published, !!draft),
    rev: shown._rev,
    liveSlug: published?.slug?.current ?? null,
    updatedAt: shown._updatedAt,
  };
}

/** For the history screen: the post as the editor has it now, and as the website shows it. */
export async function getPostStates(
  id: string,
): Promise<{ current: PostForm; live: PostForm | null } | null> {
  const [published, draft] = await writeClient().fetch<[Row | null, Row | null]>(
    `[*[_id == $id][0]{${FIELDS}}, *[_id == $draft][0]{${FIELDS}}]`,
    { id, draft: draftId(id) },
  );
  const shown = draft ?? published;
  if (!shown) return null;
  return { current: fromDocument(shown), live: published ? fromDocument(published) : null };
}

/** The categories posts use, drafts included, most used first. The starter list if Sanity doesn't answer. */
export async function listCategories(): Promise<string[]> {
  try {
    const rows = await writeClient().fetch<{ _id: string; category: string | null }[]>(
      `*[_type == "post" && defined(category) && !(_id in path("versions.**"))]{_id, category}`,
    );
    return rankCategories(rows.map((r) => ({ post: baseId(r._id), category: r.category })));
  } catch (error) {
    console.error("Blog editor: could not load the categories from Sanity", error);
    return [...STARTER_CATEGORIES];
  }
}
