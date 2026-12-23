import { describe, expect, it } from "vitest";
import type { BlogPost, PostBody } from "@/content/types";
import { newestFirst, postReadingMinutes, readingMinutes, relatedPosts, rssXml, shareLinks } from "./blog";

const words = (n: number) => Array.from({ length: n }, () => "word").join(" ");

const post = (over: Partial<BlogPost>): BlogPost => ({
  id: "post-a",
  slug: "a",
  title: "A",
  excerpt: "Excerpt",
  cover: { src: "/images/blog/a.webp", alt: "" },
  publishedAt: "2026-12-01",
  author: "Sublime Apartments",
  category: "Lagos",
  ...over,
});

const block = (...spans: string[]): PostBody[number] => ({
  _type: "block",
  _key: spans.join("").slice(0, 8),
  style: "normal",
  markDefs: [],
  children: spans.map((text, i) => ({ _type: "span", _key: String(i), text, marks: [] })),
});

describe("readingMinutes", () => {
  it("is at least one minute", () => {
    expect(readingMinutes([{ _type: "paragraph", text: "Short" }])).toBe(1);
  });

  it("counts paragraphs, headings, quotes and list items at 200 words a minute, rounding up", () => {
    expect(
      readingMinutes([
        { _type: "heading", text: words(10) },
        { _type: "paragraph", text: words(310) },
        { _type: "quote", text: words(50) },
        { _type: "list", items: [words(20), words(20)] },
      ]),
    ).toBe(3); // 410 words, so it rounds up
  });

  it("ignores image captions", () => {
    expect(readingMinutes([{ _type: "image", src: "/x.webp", alt: "", caption: words(500) }])).toBe(1);
  });
});

describe("postReadingMinutes", () => {
  it("is at least one minute", () => {
    expect(postReadingMinutes([])).toBe(1);
  });

  it("counts the words in text blocks at 200 a minute, rounding up", () => {
    expect(postReadingMinutes([block(words(150)), block(words(100))])).toBe(2);
  });

  it("joins spans split by bold or a link before counting", () => {
    // "half" and "word" in separate spans, with no space between them, make one word.
    const split = Array.from({ length: 201 }, () => block("half", "word"));
    expect(postReadingMinutes(split)).toBe(2);
    expect(postReadingMinutes([block(words(199), " ", "end")])).toBe(1);
  });

  it("ignores photos and their captions", () => {
    const photo = {
      _type: "image",
      _key: "p",
      asset: null,
      hotspot: null,
      crop: null,
      alt: "",
      caption: words(500),
    } as const;
    expect(postReadingMinutes([photo])).toBe(1);
  });
});

describe("newestFirst", () => {
  it("sorts by published date, newest first, without changing the input", () => {
    const input = [
      post({ slug: "old", publishedAt: "2026-10-01" }),
      post({ slug: "new", publishedAt: "2026-12-01" }),
    ];
    expect(newestFirst(input).map((p) => p.slug)).toEqual(["new", "old"]);
    expect(input[0].slug).toBe("old");
  });
});

describe("relatedPosts", () => {
  const all = [
    post({ slug: "current", category: "Food", publishedAt: "2026-12-01" }),
    post({ slug: "lagos-new", category: "Lagos", publishedAt: "2026-11-30" }),
    post({ slug: "food-old", category: "Food", publishedAt: "2026-09-01" }),
    post({ slug: "hosting", category: "Hosting", publishedAt: "2026-11-01" }),
  ];

  it("puts the same category first, then the newest, and never the post itself", () => {
    expect(relatedPosts(all[0], all, 3).map((p) => p.slug)).toEqual(["food-old", "lagos-new", "hosting"]);
  });

  it("returns at most the number asked for", () => {
    expect(relatedPosts(all[0], all, 2)).toHaveLength(2);
  });
});

describe("shareLinks", () => {
  const links = shareLinks("https://sublimeapartments.ng/blog/a?x=1", "Jollof & more");

  it("puts the title and link in one WhatsApp message", () => {
    expect(links.whatsapp).toBe(
      "https://wa.me/?text=" + encodeURIComponent("Jollof & more https://sublimeapartments.ng/blog/a?x=1"),
    );
  });

  it("encodes the link for X and LinkedIn", () => {
    expect(links.x).toBe(
      "https://x.com/intent/post?text=Jollof%20%26%20more&url=https%3A%2F%2Fsublimeapartments.ng%2Fblog%2Fa%3Fx%3D1",
    );
    expect(links.linkedin).toBe(
      "https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fsublimeapartments.ng%2Fblog%2Fa%3Fx%3D1",
    );
  });
});

describe("rssXml", () => {
  const xml = rssXml(
    [
      post({
        slug: "b",
        title: "Suya <after> dark & late",
        excerpt: 'Spice "yaji"',
        publishedAt: "2026-12-10",
      }),
    ],
    { title: "Sublime Apartments blog", url: "https://sublimeapartments.ng", description: "Notes" },
  );

  it("escapes XML in titles and descriptions", () => {
    expect(xml).toContain("<title>Suya &lt;after&gt; dark &amp; late</title>");
    expect(xml).toContain("<description>Spice &quot;yaji&quot;</description>");
  });

  it("links each item to its absolute post URL with an RFC 822 date", () => {
    expect(xml).toContain("<link>https://sublimeapartments.ng/blog/b</link>");
    expect(xml).toContain('<guid isPermaLink="true">https://sublimeapartments.ng/blog/b</guid>');
    expect(xml).toContain("<pubDate>Thu, 10 Dec 2026 00:00:00 GMT</pubDate>");
  });

  it("is an RSS 2.0 document", () => {
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<rss version="2.0"');
  });
});
