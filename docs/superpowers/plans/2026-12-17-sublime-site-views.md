# Sublime Apartments views Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the multi-page, views-only Sublime Apartments site (Home, Apartments, Apartment detail, Guides, About, Contact, Privacy, Terms, 404) to the design spec.

**Architecture:** Next.js 16 App Router with Cache Components on. Pages are Server Components that read typed local content files; interactive parts (hero scroll, date picker, booking card, gallery lightbox, nav) are small Client Components. Pure booking logic lives in `lib/booking.ts` and is unit-tested.

**Tech Stack:** Next.js 16.5, React 19.3, Tailwind CSS 4, `lucide-react`, `motion`, `react-day-picker` + `date-fns`, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-17-sublime-site-design.md`

## Global Constraints

- Colours only: white `#ffffff`, surface `#f4f4f2`, ink `#0b0b0b`, muted `#6e6e6a`, line `#e6e6e3`. No red, no blue, no green.
- Buttons: black with white text (primary), white with thin border (secondary), 2px radius.
- Font: Neue Haas Grotesk Display Pro via `next/font/local`, weights 45 / 55 / 65 only. Nothing under 14px lighter than 55.
- Container max-width 1600px; side padding 20 / 40 / 64px (mobile / tablet / desktop).
- Photos and cards: square corners. Chips: pills.
- Logo: black (white only over the hero video), favicon black.
- Apartment: "The Residence", 2 bedrooms, Lekki, Lagos.
- All motion disabled under `prefers-reduced-motion`.
- Read the matching guide in `node_modules/next/dist/docs/` before using a Next API. `params` and `searchParams` are Promises. `useSearchParams` and anything reading "today" go inside `<Suspense>`. `generateStaticParams` must return at least one param.
- Copy: no em or en dashes.

## Review Focus

- URL with check-out on or before check-in → booking card treats it as "no dates", never shows a negative or zero-night total. (Test in Task 2.)
- `guests` in the URL missing, non-numeric, 0 or above max → clamped to 1..maxGuests. (Test in Task 2.)
- Dates overlapping a booked range → "Not available" and the WhatsApp button disabled; check-out on a booked range's first day is allowed (check-out is exclusive). (Test in Task 2.)
- Unknown slug at `/apartments/x` or `/guides/x` → styled 404. (Checked in Task 6.)
- Video fails to load or reduced motion is on → poster image shows, headline readable, no blur animation. (Checked in Task 6.)

---

### Task 1: Foundation (tokens, font, layout shell, logo, nav, footer, UI primitives)

**Files:**

- Create: `app/fonts/*.otf` (45Lt, 46LtIt, 55Rg, 65Md copied from `~/Documents/Font/Neue Haas Gothic`), `app/fonts.ts`, `components/logo.tsx`, `components/site-header.tsx`, `components/site-footer.tsx`, `components/ui/container.tsx`, `components/ui/button.tsx`, `components/ui/section-header.tsx`, `components/ui/reveal.tsx`, `app/icon.svg`
- Modify: `app/layout.tsx`, `app/globals.css`, `package.json`
- Delete: `app/page.tsx` starter content, `app/favicon.ico`, `public/*.svg` starter files

**Interfaces:**

- Produces: `<Container className?>`, `<Button href? variant="primary"|"secondary"|"ghost" size?="sm"|"md">`, `<SectionHeader eyebrow? title description? />`, `<Reveal delay?>` (fade-and-rise on view), `<Logo className? />` (SVG mark + wordmark, `currentColor`), `<SiteHeader />` (prop-less; transparent white-text over `[data-hero]` until scrolled past it, then white bar; mobile menu sheet), `<SiteFooter />`.
- Tailwind theme tokens: `bg-surface`, `text-ink`, `text-muted`, `border-line`, `font-sans`.

- [ ] Install: `npm i lucide-react motion react-day-picker date-fns` and `npm i -D vitest`; add `"test": "vitest run"`.
- [ ] Fonts, tokens and layout; logo redrawn from the reference (six chevrons flattening downward, last one a thin line).
- [ ] Verify: `npm run lint` clean, `npm run build` passes.
- [ ] Commit.

### Task 2: Content and booking logic

**Files:**

- Create: `content/types.ts`, `content/apartments.ts`, `content/posts.ts`, `content/site.ts`, `lib/booking.ts`, `lib/booking.test.ts`, `lib/format.ts`

**Interfaces:**

- `type Apartment = { slug; name; area; city; tagline; summary; description: string[]; pricePerNight; cleaningFee; cautionFee; minNights; maxGuests; bedrooms; bathrooms; sizeSqm; images: Img[]; amenities: Amenity[]; houseRules: string[]; checkIn: "15:00"; checkOut: "11:00"; booked: DateRange[] }`, `Img = { src; alt }`, `DateRange = { from: string; to: string }` (ISO `yyyy-mm-dd`, `to` exclusive), `Amenity = { icon: AmenityIcon; label }`.
- `type Post = { slug; title; excerpt; cover: Img; date; readMinutes; body: string[] }`.
- `site = { name, phone, whatsapp (digits only), email, instagram, tiktok, address area, hours }`.
- `getApartment(slug): Apartment | undefined`, `getPost(slug): Post | undefined`.
- `lib/booking.ts`:
  - `nightsBetween(checkIn: string, checkOut: string): number` (calendar-date maths, no UTC shifts; 0 if not after)
  - `parseBooking(sp: URLSearchParams, maxGuests: number): { checkIn?: string; checkOut?: string; guests: number }`
  - `isAvailable(booked: DateRange[], checkIn: string, checkOut: string): boolean`
  - `quote(a: Apartment, checkIn: string, checkOut: string): { nights; nightly; subtotal; cleaningFee; total } | null` (null when nights < minNights)
  - `whatsappUrl(phone: string, a: Apartment, b: { checkIn?; checkOut?; guests }): string`
- `lib/format.ts`: `naira(n: number): string` → `"₦85,000"`; `formatDate(iso): string` → `"Fri 19 Dec"`.

- [ ] Write `lib/booking.test.ts`: nights `2026-12-19`→`2026-12-22` = 3; reversed or equal = 0; parseBooking drops reversed dates; guests `"abc"`, `"0"`, `"9"` (max 4) → 1, 1, 4; isAvailable false when overlapping, true when check-out equals a booked `from`, true when check-in equals a booked `to`; quote for 3 nights at 85,000 + 15,000 cleaning = 270,000; quote null under minNights; whatsappUrl starts with `https://wa.me/<digits>?text=` and contains the encoded dates.
- [ ] Run `npm test` and see them fail; implement; run and see them pass.
- [ ] Commit.

### Task 3: Photos and hero video

**Files:**

- Create: `public/images/residence/*.webp`, `public/images/lekki/*.webp`, `public/images/guides/*.webp`, `public/video/hero.mp4`, `public/video/hero-poster.webp`, `public/CREDITS.md`

- [ ] Pick photos from Unsplash (modern 2-bed apartment interiors, warm neutral tones, consistent light), plus Lagos/Lekki exteriors; resize to max 2400px wide, webp q≈78.
- [ ] Hero video: free-licence interior or city clip, cut to ≤15s, 1920 wide and ≤6 MB, H.264, no audio; poster frame as webp.
- [ ] Record each source URL and licence in `public/CREDITS.md`; reference images from `content/`.
- [ ] Commit.

### Task 4: Home page

**Files:**

- Create: `components/home/hero.tsx` (client), `components/booking/booking-bar.tsx` (client), `components/booking/date-range-field.tsx` (client), `components/booking/guests-field.tsx` (client), `components/apartments/apartment-card.tsx`, `components/home/*` section files, `components/gallery/gallery-grid.tsx` (client, with lightbox)
- Modify: `app/page.tsx`

**Interfaces:**

- `<Hero />`: 200vh-tall section with a sticky 100vh video; `useScroll` progress 0→0.5 drives `blur(0→16px)` and a dark overlay 0→0.45; headline block opacity/translate in from 0.25→0.6. Reduced motion: static poster, text visible.
- `<BookingBar apartments={Pick<Apartment,"slug"|"name"|"maxGuests">[]} variant="overlap"|"card" />`: submits to `/apartments/<slug>?checkIn=&checkOut=&guests=`. Calendar opens in a popover (desktop) or bottom sheet (mobile); past days disabled.
- `<ApartmentCard apartment size?="lg"|"md" />`: photo, name, area, `naira(pricePerNight)` / night, guests, beds, baths, m² with Lucide icons.

- [ ] Build sections in spec order: hero, booking bar, intro, gallery, amenities, apartments, how booking works, location, reviews, guides teaser, CTA.
- [ ] Verify in the browser at 390px and 1440px.
- [ ] Commit.

### Task 5: Apartments list and detail

**Files:**

- Create: `app/apartments/page.tsx`, `app/apartments/[slug]/page.tsx`, `components/apartments/booking-card.tsx` (client), `components/apartments/availability-calendar.tsx` (client), `components/apartments/coming-soon-card.tsx`, `components/page-header.tsx`

**Interfaces:**

- Consumes Task 2 `parseBooking`, `quote`, `isAvailable`, `whatsappUrl`; Task 4 `BookingBar`, `ApartmentCard`, `GalleryGrid`.
- `generateStaticParams` returns every apartment slug; unknown slug → `notFound()`. `generateMetadata` sets title and description.
- `<BookingCard apartment />` reads `useSearchParams` (wrapped in `<Suspense>`), shows dates, guests, the quote breakdown and availability, keeps the URL in sync; sticky on desktop, bottom bar plus sheet on mobile.

- [ ] Build list (catalog + coming-soon tile) and detail (gallery, facts, description, amenities, rules, times, calendar, booking card).
- [ ] Verify `/apartments/the-residence?checkIn=…&checkOut=…&guests=2` shows the right total; `/apartments/nope` shows 404.
- [ ] Commit.

### Task 6: Guides, About, Contact, legal, 404, metadata; final check

**Files:**

- Create: `app/guides/page.tsx`, `app/guides/[slug]/page.tsx`, `app/about/page.tsx`, `app/contact/page.tsx`, `components/contact/contact-form.tsx` (client, shows a thank-you state, sends nothing), `app/privacy/page.tsx`, `app/terms/page.tsx`, `app/not-found.tsx`, `app/sitemap.ts`, `app/robots.ts`

- [ ] Build the pages with the shared header/section patterns.
- [ ] `npm run lint`, `npm test`, `npm run build` all pass.
- [ ] Screenshots of every page at 390px and 1440px; check the Review Focus list by hand (bad URLs, 404s, reduced motion, video blocked).
- [ ] Commit.
