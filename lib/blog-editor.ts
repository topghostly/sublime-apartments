// The admin's blog editor, shared by the browser (form, checks) and the server (saving).
// Posts are Sanity `post` documents; field names match sanity/schema/post.ts and
// lib/sanity/queries.ts. A draft is the same document under the id `drafts.<id>`,
// the way Sanity Studio stores drafts, so either can open the other's work.

/** Offered while no post has a category yet. After that, the list is whatever posts use. */
export const STARTER_CATEGORIES = ["Lagos", "Food", "Hosting"];
export const CATEGORY_MAX = 30;
export const TITLE_SOFT_MAX = 90;
export const EXCERPT_MAX = 200;
export const SLUG_MAX = 80;
export const DEFAULT_AUTHOR = "Sublime Apartments";

export type Hotspot = { x: number; y: number };
type Crop = { top: number; bottom: number; left: number; right: number };

export type CoverValue = {
  /** Sanity image asset id, `image-<hash>-<w>x<h>-<ext>`. */
  assetId: string;
  alt: string;
  hotspot: Hotspot | null;
  /** Kept as it was set in Sanity Studio, if ever. The editor here doesn't crop. */
  crop: Crop | null;
};

/** A block of the post body: Sanity portable text (text blocks and photos). */
export type BodyBlock = { _type: string; _key: string; [field: string]: unknown };

export type PostForm = {
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  /** `yyyy-mm-dd` */
  publishedAt: string;
  author: string;
  cover: CoverValue | null;
  body: BodyBlock[];
};

export type PostStatus = "draft" | "published" | "changes";

export const STATUS_LABEL: Record<PostStatus, string> = {
  draft: "Draft",
  published: "Published",
  changes: "Unpublished changes",
};

export const draftId = (id: string) => `drafts.${id}`;
export const isDraftId = (id: string) => id.startsWith("drafts.");
export const baseId = (id: string) => id.replace(/^drafts\./, "");

/** Sanity ids for posts made here: letters, digits, dashes. Anything else is refused. */
export const isPostId = (id: string) => /^[A-Za-z0-9][A-Za-z0-9-]{5,63}$/.test(id);

export function statusOf(hasPublished: boolean, hasDraft: boolean): PostStatus {
  if (hasPublished) return hasDraft ? "changes" : "published";
  return "draft";
}

/** "December in Lagos: plan ahead!" → "december-in-lagos-plan-ahead" */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, "");
}

export const todayInLagos = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(now);

export const emptyPost = (today: string): PostForm => ({
  title: "",
  slug: "",
  excerpt: "",
  category: "",
  publishedAt: today,
  author: DEFAULT_AUTHOR,
  cover: null,
  body: [],
});

/* ---------- Checks ---------- */

type TextBlock = { _type: "block"; children?: { text?: string }[] };
const isTextBlock = (b: BodyBlock): b is BodyBlock & TextBlock => b._type === "block";
const blockText = (b: TextBlock) => (b.children ?? []).map((c) => c.text ?? "").join("");

export const bodyHasText = (body: BodyBlock[]) => body.some((b) => isTextBlock(b) && blockText(b).trim());

/** Photos in the post body that have no description yet. */
export const photosMissingAlt = (body: BodyBlock[]) =>
  body.filter((b) => b._type === "image" && !String(b.alt ?? "").trim());

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type PostErrors = Partial<Record<keyof PostForm | "coverAlt", string>>;

/** What stops a post from being published, field by field. Empty when it can go live. */
export function publishErrors(form: PostForm): PostErrors {
  const e: PostErrors = {};
  if (!form.title.trim()) e.title = "Give the post a title.";
  if (!form.slug) e.slug = "Add a web address for the post.";
  else if (!SLUG_PATTERN.test(form.slug) || form.slug.length > SLUG_MAX)
    e.slug = "Use lowercase letters, numbers and dashes only.";
  if (!form.excerpt.trim())
    e.excerpt = "Write a short summary. It shows on the blog page and in shared links.";
  else if (form.excerpt.length > EXCERPT_MAX) e.excerpt = `Keep the summary under ${EXCERPT_MAX} characters.`;
  const category = form.category.trim() ? categoryError(form.category) : "Pick a category, or add one.";
  if (category) e.category = category;
  if (!isDate(form.publishedAt)) e.publishedAt = "Pick a date.";
  if (!form.author.trim()) e.author = "Say who wrote it.";
  if (!form.cover) e.cover = "Add a cover photo.";
  else if (!form.cover.alt.trim()) e.coverAlt = "Describe the cover photo in a few words.";
  if (!bodyHasText(form.body)) e.body = "Write the post before publishing.";
  else if (photosMissingAlt(form.body).length) e.body = "Each photo in the post needs a description.";
  return e;
}

/** Limits that apply even to drafts, so a stray paste can't store something absurd. */
export function draftErrors(form: PostForm): PostErrors {
  const e: PostErrors = {};
  if (form.title.length > 300) e.title = "That title is too long.";
  if (form.excerpt.length > 1000) e.excerpt = "That summary is too long.";
  if (form.slug && (!/^[a-z0-9-]+$/.test(form.slug) || form.slug.length > SLUG_MAX))
    e.slug = "Use lowercase letters, numbers and dashes only.";
  const category = form.category && categoryError(form.category);
  if (category) e.category = category;
  if (form.publishedAt && !isDate(form.publishedAt)) e.publishedAt = "Pick a date.";
  if (form.author.length > 100) e.author = "That name is too long.";
  if (form.body.length > 2000) e.body = "This post is too long to save.";
  return e;
}

/* ---------- Categories ---------- */

/** Spaces tidied and the first letter capitalised: "  food   in lagos" is "Food in lagos". */
export function tidyCategory(input: string): string {
  const v = input.trim().replace(/\s+/g, " ");
  return v.charAt(0).toLocaleUpperCase("en-GB") + v.slice(1);
}

const sameCategory = (a: string, b: string) => a.localeCompare(b, "en-GB", { sensitivity: "base" }) === 0;

/** What was typed, spelt the way an existing category already is, so "food" joins "Food". */
export function matchCategory(input: string, known: readonly string[]): string {
  const tidy = tidyCategory(input);
  return known.find((k) => sameCategory(k, tidy)) ?? tidy;
}

/** Why a category can't be used, or undefined when it can. */
export function categoryError(category: string): string | undefined {
  if (category.length > CATEGORY_MAX) return `Keep the category under ${CATEGORY_MAX} characters.`;
  if (!/^[\p{L}\p{N}][\p{L}\p{N} &'’.,-]*$/u.test(category)) return "Use letters, numbers and spaces only.";
  return undefined;
}

/**
 * The categories to offer, most used first: one count per post, however it's spelt.
 * The starter list only while no post has a category.
 */
export function rankCategories(used: readonly { post: string; category?: string | null }[]): string[] {
  const groups = new Map<string, { posts: Set<string>; spellings: Map<string, number> }>();
  for (const { post, category } of used) {
    const name = category ? tidyCategory(category) : "";
    if (!name || categoryError(name)) continue;
    const key = name.toLocaleLowerCase("en-GB");
    const g = groups.get(key) ?? { posts: new Set(), spellings: new Map() };
    g.posts.add(post);
    g.spellings.set(name, (g.spellings.get(name) ?? 0) + 1);
    groups.set(key, g);
  }
  if (!groups.size) return [...STARTER_CATEGORIES];
  return [...groups.values()]
    .map((g) => ({
      count: g.posts.size,
      name: [...g.spellings.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0],
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "en-GB"))
    .map((c) => c.name);
}

/* ---------- Sanity documents ---------- */

/** A post as Sanity stores it, minus `_id`. */
export function toDocument(form: PostForm) {
  const { cover } = form;
  return {
    _type: "post",
    title: form.title.trim(),
    slug: { _type: "slug", current: form.slug },
    excerpt: form.excerpt.trim(),
    ...(form.category ? { category: form.category } : {}),
    ...(form.publishedAt ? { publishedAt: form.publishedAt } : {}),
    author: form.author.trim(),
    ...(cover
      ? {
          cover: {
            _type: "image",
            asset: { _type: "reference", _ref: cover.assetId },
            alt: cover.alt.trim(),
            ...(cover.hotspot
              ? { hotspot: { _type: "sanity.imageHotspot", ...cover.hotspot, width: 0.4, height: 0.4 } }
              : {}),
            ...(cover.crop ? { crop: { _type: "sanity.imageCrop", ...cover.crop } } : {}),
          },
        }
      : {}),
    body: form.body,
  };
}

type StoredImage = {
  asset?: { _ref?: string };
  alt?: string;
  hotspot?: Hotspot | null;
  crop?: Crop | null;
};

export type StoredPost = {
  title?: string;
  slug?: { current?: string };
  excerpt?: string;
  category?: string;
  publishedAt?: string;
  author?: string;
  cover?: StoredImage | null;
  body?: BodyBlock[] | null;
};

/** A stored post back into the editor's form. */
export function fromDocument(doc: StoredPost): PostForm {
  const c = doc.cover;
  return {
    title: doc.title ?? "",
    slug: doc.slug?.current ?? "",
    excerpt: doc.excerpt ?? "",
    category: doc.category ?? "",
    publishedAt: doc.publishedAt ?? "",
    author: doc.author ?? "",
    cover: c?.asset?._ref
      ? {
          assetId: c.asset._ref,
          alt: c.alt ?? "",
          hotspot: c.hotspot ? { x: c.hotspot.x, y: c.hotspot.y } : null,
          crop: c.crop
            ? { top: c.crop.top, bottom: c.crop.bottom, left: c.crop.left, right: c.crop.right }
            : null,
        }
      : null,
    body: doc.body ?? [],
  };
}

/** Whether two forms would save the same post. */
export const sameForm = (a: PostForm, b: PostForm) => JSON.stringify(a) === JSON.stringify(b);

/** Turns what someone typed into a link the post can use, or null when it can't be one. */
export function normaliseHref(input: string): string | null {
  const v = input.trim();
  if (!v) return null;
  if (/^\/(?!\/)\S*$/.test(v)) return v;
  if (/^(mailto|tel):\S+$/i.test(v)) return v;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return `mailto:${v}`;
  if (/^\+?[\d\s()-]{7,}$/.test(v)) return `tel:${v.replace(/[\s()-]/g, "")}`;
  const withScheme = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const url = new URL(withScheme);
    return url.hostname.includes(".") ? url.href : null;
  } catch {
    return null;
  }
}

/** "just now", "5 min ago", "3 h ago", then the date: when the post was last saved. */
export function savedAgo(at: number, now: number): string {
  const seconds = Math.max(0, Math.round((now - at) / 1000));
  if (seconds < 45) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" });
  return `on ${day.format(at)}`;
}
