# Blog and guides split

Date: 18 Dec 2026. Extends `2026-12-17-sublime-site-design.md`.

## Why

The client wants to write often and publish without a developer. Guides are different: practical, evergreen notes that rarely change. So they become two sections with different owners.

|            | Guides                     | Blog                                |
| ---------- | -------------------------- | ----------------------------------- |
| What       | What a guest needs to know | Stories, Lagos, food, hosting       |
| Written by | Developer, once            | Client, often                       |
| Lives in   | `content/guides.ts` (code) | `content/blog.ts` now, Sanity later |
| Dates      | "Updated" month only       | Published date, newest first        |
| Look       | Handbook list, grouped     | Magazine: lead story, then cards    |

## Decisions

- Views first: sample blog posts in a local file shaped like the Sanity `post` schema (block content: paragraph, heading, image, quote, list). Sanity wiring is a later step.
- Two old guides move to the blog because they date: "A slow weekend in Lekki" and "Eating well near the apartment". Two new evergreen guides replace them: getting around Lagos, and power, water and Wi-Fi.
- Guides never carry private stay details (address, door codes, Wi-Fi password). Those go in the booking confirmation.
- Author is "Sublime Apartments" until the client names a writer. No invented people.
- Shareable: per-post link previews (Open Graph and Twitter, `summary_large_image`) using a 1200x630 JPEG of the cover, because WhatsApp handles JPEG reliably and `next/og` would make large PNGs from photos. Share row: native share sheet where the browser has one, then WhatsApp, X, LinkedIn and copy link. RSS at `/blog/rss.xml`.
- Navigation: Apartments, Guides, Blog, About, Contact. The home page teaser shows the latest blog posts.
- No topic filter or pagination yet: five posts don't need them. Revisit with Sanity.

## Tested logic (`lib/blog.ts`)

`readingMinutes`, `newestFirst`, `relatedPosts` (same category first), `shareLinks`, `rssXml` (escapes XML).
