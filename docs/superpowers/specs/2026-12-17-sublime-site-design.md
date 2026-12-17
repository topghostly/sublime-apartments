# Sublime Apartments website: views design

Date: 17 Dec 2026. Builds on `sublimeapartments-handoff-v2.md` (stack, pages, phases).

## Intent

A multi-page shortlet site for Sublime Apartments (sublimeapartments.ng, Lagos), good enough to show the client before we ask him for real details and accounts. It has to look clearly more modern and better made than mahinahomes.com, and as clean as the "Horizon Estate" reference shot. Mobile matters most.

This phase is **views only**: no database, no Sanity, no Paystack. Content lives in typed local files shaped like the future Sanity schemas, so swapping later is mechanical.

## Goals

- Brand-first site (approach A): the home page sells *the* apartment, not a marketplace.
- A small catalog that already works for more than one apartment.
- A date picker right under the hero (check-in, check-out, guests), as in the Horizon reference's filter bar.
- Real photography (free-licence stock, self-hosted) and a full-screen hero video.
- One consistent design system across every page.

## Non-goals (this phase)

- Real booking, payments, availability from Airbnb iCal, admin dashboard, blog CMS.
- Privacy policy and terms content (simple placeholder pages only).
- Final copy, prices and photos: those come from the client (handoff section 11).

## Anti-goals

- A single long page, or anything that reads as a generic template.
- A marketplace look (big property-type search, fake inventory) when there is one apartment.
- Colour accents: no red, no blue.
- Heavy motion that makes phones janky or ignores reduced-motion settings.

## Approaches considered

- **A. Brand-first (picked by the user).** Home page is about the apartment; catalog pages are built for many units but show what exists. Honest for the demo, scales later.
- **B. Marketplace-style, like Mahina.** Category browsing, search, made-up units to fill a grid. Rejected: the client would see apartments he doesn't have, and the search would be empty in practice.

## Design system

**Reference pattern (Horizon Estate):** white and very light grey surfaces, big quiet headings, a small muted paragraph set to the right of each section heading, thin borders, small black buttons, sharp photos, generous spacing. We follow that pattern everywhere and push it further with motion and better photography.

- **Type:** Neue Haas Grotesk Display Pro (local files from `~/Documents/Font/Neue Haas Gothic`), loaded with `next/font/local`. Weights used: 45 Light (large headings), 55 Roman (body), 65 Medium (labels, buttons). Display cut is thin at small sizes, so nothing below 14px uses weights lighter than Roman.
  - Licence: the client needs a Monotype web licence before launch. Fine for the demo.
- **Colour:** white `#ffffff`, surface `#f4f4f2`, ink `#0b0b0b`, muted `#6e6e6a`, line `#e6e6e3`. Buttons are black with white text; secondary buttons are white with a thin border. No accent colour.
- **Icons:** `lucide-react`, 16–20px, 1.5 stroke.
- **Layout:** container max-width 1600px, side padding 20px mobile, 40px tablet, 64px desktop. 12-column grid on desktop.
- **Shape:** photos and cards have square corners (Horizon). Small tags and chips are pills. Buttons have a 2px radius.
- **Section header pattern (used on every section):** small eyebrow label, large heading on the left (two lines max), short muted paragraph on the right. Stacks on mobile.
- **Motion:** `motion` for scroll-linked effects; text and images reveal with a short fade-and-rise once in view. All motion off under `prefers-reduced-motion`.

## Logo

Redraw the attached chevron mark (stacked roof chevrons getting flatter, ending in a thin line) as an inline SVG using `currentColor`, so it is black on white and white over the video. Wordmark "Sublime Apartments" set in the brand font beside it. The logo is black everywhere (white only when it sits over the hero video), favicon included. The original green and cream are not used.

## Pages

1. **Home `/`**
   - **Hero:** full-screen muted looping video (with a poster image). It stays pinned while the user scrolls; as they scroll, the video blurs and darkens, and the headline, a short line of copy and a "View the apartment" button rise in over it. Nav is transparent with white text over the video, then turns white with black text after the hero.
   - **Booking bar:** directly under the hero, overlapping its bottom edge (desktop) or as a card (mobile). Check-in, check-out (one date-range calendar popover), guests stepper, "Check availability" button. Leads to the apartment page with the dates filled in.
   - **Introduction:** section header + a large photo pair.
   - **Gallery:** bento grid of interior photos (living, bedroom, kitchen, bathroom, view), click to open a lightbox.
   - **Amenities:** icon grid (Wi-Fi, 24/7 power, security, parking, kitchen, AC, smart TV, workspace, cleaning).
   - **Our apartments:** catalog cards (photo, name, area, price per night, guests, beds, baths, size).
   - **How booking works:** three steps (pick dates, confirm on WhatsApp, check in).
   - **Location:** area copy, nearby places with travel times, static map image.
   - **Guest reviews:** placeholder quotes, clearly marked as sample in code.
   - **Guides teaser:** three post cards.
   - **Closing CTA**, then footer (nav, contact, WhatsApp, socials, newsletter field).
2. **Apartments `/apartments`:** page header, booking bar, catalog grid. With one apartment it shows that card large plus a quiet "More residences coming soon" tile.
3. **Apartment detail `/apartments/[slug]`:** photo gallery, title and facts row, description, amenities, house rules, check-in and check-out times, availability calendar (demo data), sticky booking card on desktop (dates, guests, nightly price × nights, cleaning fee, total) with "Book on WhatsApp" that pre-fills a message. Bottom bar on mobile.
4. **Guides `/guides`** and **post `/guides/[slug]`:** 3–4 sample posts (e.g. getting around Lekki, airport to the apartment, where to eat).
5. **About `/about`:** the story, values, photos.
6. **Contact `/contact`:** enquiry form (no sending yet), WhatsApp, phone, email, hours.
7. **Privacy `/privacy`** and **Terms `/terms`:** placeholder text.
8. **404 page** in the same style.

## Content and assets

- `content/` holds typed data: `apartments.ts`, `posts.ts`, `site.ts`, shaped like the Sanity `apartment`, `post` and `siteSettings` schemas in the handoff.
- **One apartment** in the catalog for now. Adding a second is one more entry in `apartments.ts`.
- Photos: Unsplash (Unsplash Licence) downloaded into `public/images`, resized, served through `next/image`. Hero video: a free-licence clip (Pexels or similar), compressed to a small MP4 for phones, with a poster frame. Sources listed in `public/CREDITS.md`.
- The apartment: **The Residence**, a 2-bedroom apartment in **Lekki**, Lagos (confirmed by the user 17 Dec). Prices and exact details are placeholders until the client confirms.
- Copy: written placeholder copy in a warm, plain tone.

## Builder's calls (decided by me, correct if wrong)

- Catalog shows one apartment plus a "coming soon" tile, not made-up units (user did not object).
- Date picker uses `react-day-picker` styled to the system, not the browser's native input.
- Static map image now; a live map waits for the real address.

## Left to the builder

Exact spacing scale, animation timings, photo choices, and copy wording, within the rules above.
