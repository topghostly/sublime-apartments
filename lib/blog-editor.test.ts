import { describe, expect, it } from "vitest";
import {
  baseId,
  categoryError,
  draftErrors,
  draftId,
  emptyPost,
  fromDocument,
  isPostId,
  matchCategory,
  normaliseHref,
  publishErrors,
  rankCategories,
  sameForm,
  savedAgo,
  slugify,
  statusOf,
  STARTER_CATEGORIES,
  tidyCategory,
  toDocument,
  todayInLagos,
  type BodyBlock,
  type PostForm,
} from "./blog-editor";

const paragraph = (text: string, key = "p1"): BodyBlock => ({
  _type: "block",
  _key: key,
  style: "normal",
  markDefs: [],
  children: [{ _type: "span", _key: `${key}s`, text, marks: [] }],
});

const photo = (alt: string): BodyBlock => ({
  _type: "image",
  _key: "img1",
  asset: { _type: "reference", _ref: "image-abc-800x600-webp" },
  alt,
});

const ready = (over: Partial<PostForm> = {}): PostForm => ({
  title: "December in Lagos",
  slug: "december-in-lagos",
  excerpt: "What to book early, and where to eat.",
  category: "Lagos",
  publishedAt: "2026-12-23",
  author: "Sublime Apartments",
  cover: {
    assetId: "image-abc-2400x1600-webp",
    alt: "Lekki at dusk",
    hotspot: { x: 0.3, y: 0.6 },
    crop: null,
  },
  body: [paragraph("Detty December is here.")],
  ...over,
});

describe("ids", () => {
  it("maps between a post and its draft", () => {
    expect(draftId("abc123")).toBe("drafts.abc123");
    expect(baseId("drafts.abc123")).toBe("abc123");
    expect(baseId("abc123")).toBe("abc123");
  });

  it("accepts Sanity-style ids and refuses paths or drafts", () => {
    expect(isPostId("3f1c2a9e-1b2c-4d5e-8f90-123456789abc")).toBe(true);
    expect(isPostId("drafts.abc123")).toBe(false);
    expect(isPostId("../etc")).toBe(false);
    expect(isPostId("new")).toBe(false);
  });

  it("names the status from what exists", () => {
    expect(statusOf(false, true)).toBe("draft");
    expect(statusOf(true, false)).toBe("published");
    expect(statusOf(true, true)).toBe("changes");
  });
});

describe("slugify", () => {
  it("makes a clean web address from a title", () => {
    expect(slugify("December in Lagos: plan ahead!")).toBe("december-in-lagos-plan-ahead");
    expect(slugify("Where we’d eat & drink")).toBe("where-wed-eat-and-drink");
    expect(slugify("Café Jollof")).toBe("cafe-jollof");
    expect(slugify("  --  ")).toBe("");
  });

  it("caps the length without leaving a dash at the end", () => {
    const slug = slugify("word ".repeat(40));
    expect(slug.length).toBeLessThanOrEqual(80);
    expect(slug.endsWith("-")).toBe(false);
  });
});

describe("todayInLagos", () => {
  it("uses Lagos time, not UTC", () => {
    // 23:30 UTC on the 22nd is 00:30 on the 23rd in Lagos.
    expect(todayInLagos(new Date("2026-12-22T23:30:00Z"))).toBe("2026-12-23");
  });
});

describe("publishErrors", () => {
  it("passes a complete post", () => {
    expect(publishErrors(ready())).toEqual({});
  });

  it("lists everything an empty post still needs", () => {
    const e = publishErrors(emptyPost("2026-12-23"));
    expect(Object.keys(e).sort()).toEqual(["body", "category", "cover", "excerpt", "slug", "title"]);
  });

  it("asks for the cover description separately", () => {
    const e = publishErrors(ready({ cover: { ...ready().cover!, alt: " " } }));
    expect(e).toEqual({ coverAlt: expect.any(String) });
  });

  it("treats a body of empty lines as empty", () => {
    expect(publishErrors(ready({ body: [paragraph("   ")] })).body).toBeDefined();
  });

  it("needs a description for every photo in the post", () => {
    expect(publishErrors(ready({ body: [paragraph("Hi"), photo("")] })).body).toMatch(/photo/);
    expect(publishErrors(ready({ body: [paragraph("Hi"), photo("A plate of suya")] }))).toEqual({});
  });

  it("refuses odd web addresses and long summaries", () => {
    expect(publishErrors(ready({ slug: "Bad Slug" })).slug).toBeDefined();
    expect(publishErrors(ready({ slug: "trailing-" })).slug).toBeDefined();
    expect(publishErrors(ready({ excerpt: "x".repeat(201) })).excerpt).toBeDefined();
  });

  it("refuses an impossible date", () => {
    expect(publishErrors(ready({ publishedAt: "2026-13-40" })).publishedAt).toBeDefined();
  });
});

describe("draftErrors", () => {
  it("lets an unfinished draft save", () => {
    expect(draftErrors(emptyPost("2026-12-23"))).toEqual({});
    expect(draftErrors(ready({ title: "", slug: "half-typed-" }))).toEqual({});
  });

  it("still stops absurd input", () => {
    expect(draftErrors(ready({ title: "x".repeat(301) })).title).toBeDefined();
    expect(draftErrors(ready({ slug: "<script>" })).slug).toBeDefined();
    expect(draftErrors(ready({ category: "x".repeat(31) })).category).toBeDefined();
    expect(draftErrors(ready({ category: "<b>Food</b>" })).category).toBeDefined();
  });

  it("takes a category nobody has used before", () => {
    expect(draftErrors(ready({ category: "Nightlife" }))).toEqual({});
    expect(publishErrors(ready({ category: "Nightlife" }))).toEqual({});
  });
});

describe("toDocument and fromDocument", () => {
  it("round-trips a post through the shape Sanity stores", () => {
    const form = ready({ body: [paragraph("Hello"), photo("Suya")] });
    expect(fromDocument(toDocument(form))).toEqual(form);
  });

  it("stores the cover the way Sanity Studio does", () => {
    const doc = toDocument(ready());
    expect(doc.slug).toEqual({ _type: "slug", current: "december-in-lagos" });
    expect(doc.cover).toEqual({
      _type: "image",
      asset: { _type: "reference", _ref: "image-abc-2400x1600-webp" },
      alt: "Lekki at dusk",
      hotspot: { _type: "sanity.imageHotspot", x: 0.3, y: 0.6, width: 0.4, height: 0.4 },
    });
  });

  it("leaves out what a draft hasn't got yet", () => {
    const doc = toDocument(emptyPost("2026-12-23"));
    expect(doc).not.toHaveProperty("cover");
    expect(doc).not.toHaveProperty("category");
  });

  it("opens a post with missing fields without crashing", () => {
    expect(fromDocument({})).toEqual({
      title: "",
      slug: "",
      excerpt: "",
      category: "",
      publishedAt: "",
      author: "",
      cover: null,
      body: [],
    });
  });

  it("trims what was typed", () => {
    const doc = toDocument(ready({ title: "  Spaced  ", excerpt: " Summary " }));
    expect(doc.title).toBe("Spaced");
    expect(doc.excerpt).toBe("Summary");
  });

  it("compares forms by content", () => {
    expect(sameForm(ready(), ready())).toBe(true);
    expect(sameForm(ready(), ready({ title: "Other" }))).toBe(false);
  });
});

describe("normaliseHref", () => {
  it.each([
    ["https://example.com/a", "https://example.com/a"],
    ["example.com", "https://example.com/"],
    ["/apartments", "/apartments"],
    ["hello@sublimeapartments.ng", "mailto:hello@sublimeapartments.ng"],
    ["mailto:a@b.co", "mailto:a@b.co"],
    ["+234 801 234 5678", "tel:+2348012345678"],
    ["tel:+2348012345678", "tel:+2348012345678"],
  ])("%s → %s", (input, expected) => {
    expect(normaliseHref(input)).toBe(expected);
  });

  it.each(["", "   ", "not a link", "javascript:alert(1)"])("refuses %j", (input) => {
    expect(normaliseHref(input)).toBeNull();
  });

  it("never stores a protocol-relative link", () => {
    expect(normaliseHref("//example.com")).toBe("https://example.com/");
  });
});

describe("savedAgo", () => {
  const now = Date.parse("2026-12-23T12:00:00Z");
  it("reads naturally", () => {
    expect(savedAgo(now - 10_000, now)).toBe("just now");
    expect(savedAgo(now - 5 * 60_000, now)).toBe("5 min ago");
    expect(savedAgo(now - 3 * 3_600_000, now)).toBe("3 h ago");
    expect(savedAgo(Date.parse("2026-12-19T12:00:00Z"), now)).toBe("on 19 Dec");
  });
});

describe("categories", () => {
  it("tidies what was typed", () => {
    expect(tidyCategory("  food   in lagos ")).toBe("Food in lagos");
    expect(tidyCategory("")).toBe("");
  });

  it("joins an existing category whatever the capitals", () => {
    expect(matchCategory("food", ["Lagos", "Food"])).toBe("Food");
    expect(matchCategory(" HOSTING ", ["Hosting"])).toBe("Hosting");
    expect(matchCategory("nightlife", ["Food"])).toBe("Nightlife");
  });

  it("accepts ordinary names and refuses odd ones", () => {
    expect(categoryError("Food & drink")).toBeUndefined();
    expect(categoryError("Lagos, after dark")).toBeUndefined();
    expect(categoryError("Àṣà")).toBeUndefined();
    expect(categoryError("-Food")).toBeDefined();
    expect(categoryError("Food!")).toBeDefined();
    expect(categoryError("x".repeat(31))).toBeDefined();
  });

  it("offers the most used first, one count per post", () => {
    expect(
      rankCategories([
        { post: "a", category: "Food" },
        { post: "a", category: "Food" }, // its draft
        { post: "b", category: "Lagos" },
        { post: "c", category: "lagos" },
        { post: "d", category: "Hosting" },
        { post: "e", category: "" },
        { post: "f", category: null },
      ]),
    ).toEqual(["Lagos", "Food", "Hosting"]);
  });

  it("keeps the spelling most posts use", () => {
    expect(
      rankCategories([
        { post: "a", category: "Eating out" },
        { post: "b", category: "Eating Out" },
        { post: "c", category: "Eating out" },
      ]),
    ).toEqual(["Eating out"]);
  });

  it("starts from a short list while no post has a category", () => {
    expect(rankCategories([])).toEqual(STARTER_CATEGORIES);
  });
});
