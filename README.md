# Sublime Apartments

Website and admin for Sublime Apartments, serviced shortlet apartments in Oba Ile, Akure: a single room, two mini flats and six two-bedroom apartments.

Guests browse the apartments, check live availability and send a booking request on WhatsApp with their dates and the price already filled in. The team runs bookings, payments, enquiries, the calendar, apartment listings and the blog from a private admin that signs in with passkeys.

## What's in it

**Website**

- Home page with a video hero, date search, photos of each kind of apartment, a picker for the two-bedroom flats and an intro animation on the first visit
- Apartment pages with photos, a video with a button for each room, amenities, house rules, a live availability calendar and a booking card that works out the price, including the cleaning fee and security deposit when they are set
- Dates live in the address, so a guest can share a link with their stay already chosen
- Guides for guests (arriving and leaving, house rules, electricity and internet), plus about, contact, privacy and terms pages
- A blog with an RSS feed and share buttons. Published posts are on the site within seconds
- Sitemap, robots and generated Open Graph images for link previews

**Admin** (`/admin`)

- Overview of upcoming check-ins and check-outs
- Bookings with payments in kobo, holds that expire and a guard against double booking
- Enquiries from the contact form
- Calendar with date blocking
- Apartments: add, edit, hide and archive, with photos in object storage
- Blog: write, edit and publish posts in the admin's own editor, with drafts that save as you type and earlier versions to look back at and restore
- Team: invite people with a one-time setup link and choose which areas each person can use
- Sign-in with passkeys only (Face ID, fingerprint, screen lock or PIN). Sessions last one day and are checked on the server for every page and action

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Cache Components) and React 19
- TypeScript, Tailwind CSS 4, Motion
- [Neon](https://neon.tech) Postgres with [Drizzle ORM](https://orm.drizzle.team), Neon Object Storage for photos
- [Sanity](https://www.sanity.io) for the blog
- [SimpleWebAuthn](https://simplewebauthn.dev) for passkeys, Zod for form validation
- Vitest, ESLint and Prettier
- Hosted on Vercel

## Getting started

You need Node.js 24 and a Neon project.

```bash
npm install
cp .env.example .env.local   # then fill it in, or run `neon env pull`
npm run db:migrate           # create the tables
npm run db:seed              # optional: demo apartments, bookings and enquiries
npm run dev                  # http://localhost:3000
```

`.env.example` lists every variable with a note on what it is for. Locally, leave `APP_URL` empty: passkeys are tied to the address they were made on, and the app falls back to `localhost:3000`.

### First admin account

Make a one-time setup link for the first owner, open it and create a passkey:

```bash
npm run admin:invite -- --name "Ada Obi" --email ada@example.com --owner
```

Everyone after that is invited from the Team page.

For the developer there is also a master key login, separate from passkeys, with an optional Telegram alert on every attempt. Run `npm run admin:master-key` and follow what it prints.

### Blog (Sanity)

Posts are written in the admin at `/admin/blog`, by anyone with the Blog permission. There is no Sanity account to sign in to: the editor (`components/admin/blog/`) saves through server actions (`app/admin/(panel)/blog/actions.ts`) with `SANITY_WRITE_TOKEN`, a Sanity token with the Editor role that never reaches the browser. Writing saves a draft (`drafts.<id>`, the same way Sanity Studio stores drafts) a moment after each change; Publish copies it live. The website reads published posts without a token (`lib/sanity/`) and caches them under the `blog` tag (`lib/data/blog.ts`).

When a post is published, changed or deleted, the editor refreshes the blog straight away (publishing and unpublishing go through `/admin/refresh-blog`, because expiring the tag inside the server action would re-render the editor underneath the writer). Sanity also calls `/api/revalidate/blog` with a signed request, which covers changes made anywhere else. The webhook ("Website: refresh the blog") and `SANITY_REVALIDATE_SECRET` on Vercel must share the same secret.

Earlier versions of each post are kept in Postgres (`post_versions`, `lib/data/blog-versions.ts`), not in Sanity: Sanity's free plan keeps only 3 days of history and records every change under the website's token rather than the person. One version is kept per editing session (saves by the same person less than 10 minutes apart), plus one per publish and one per restore. The first save of a post written elsewhere, such as in Studio, keeps the post as it was first. Restoring puts the version back as a draft, so nothing changes on the website until someone publishes; deleting a post deletes its versions.

Drafts show on the website as if they were published when it runs on a developer's computer and on Vercel preview links (`showDrafts` in `lib/sanity/client.ts`). The live site only ever reads published posts.

For local work on the blog, set `NEXT_PUBLIC_SANITY_DATASET=development` so test posts go to the `development` dataset instead of the live one.

After changing a query in `lib/sanity/queries.ts` or the schema in `sanity/`, run `npm run typegen` to rewrite `sanity.types.ts`, and `npx sanity schemas deploy` after schema changes. Keep the editor's schema in `components/admin/blog/rich-text.tsx` and the checks in `lib/blog-editor.ts` in step with `sanity/schema/post.ts`. `npx sanity dev` opens a local Sanity Studio for looking at raw documents.

## Scripts

| Command                    | What it does                                       |
| -------------------------- | -------------------------------------------------- |
| `npm run dev`              | Development server                                 |
| `npm run build`            | Production build                                   |
| `npm test`                 | Unit tests (Vitest)                                |
| `npm run lint`             | ESLint                                             |
| `npm run format`           | Format everything with Prettier                    |
| `npm run db:generate`      | New migration from changes to `lib/db/schema.ts`   |
| `npm run db:migrate`       | Apply migrations                                   |
| `npm run db:seed`          | Load demo data. Refuses to run over real bookings  |
| `npm run admin:invite`     | Setup link for a new admin, from the terminal      |
| `npm run admin:master-key` | New developer master key                           |
| `npm run og`               | Regenerate the link-preview images                 |
| `npm run videos`           | Cut the client's videos again into `public/video`  |
| `npm run typegen`          | Types for the blog queries, from the Sanity schema |

## Project layout

```
app/(site)/        public website
app/admin/         admin: (auth) sign-in and setup, (panel) everything behind sign-in
components/        UI, grouped by area
content/           site copy and guides
lib/auth/          sessions, passkey relying party, permissions
lib/db/            Drizzle schema and database connection
lib/data/          queries used by pages
lib/sanity/        blog: Sanity client, queries and image URLs
sanity/            Sanity schema for posts (TypeGen and local Studio)
drizzle/           SQL migrations
scripts/           seed, invite and master key
```

## Words on the website

Guests are mostly from around Akure, so the website uses short, everyday English: "caution fee" and not "security deposit", "see what is free" and not "check availability". Keep new text the same.

The apartments were first saved in the database with harder wording, kept in `content/first-words.ts`. Where a text is still exactly that, the website shows the simple version from `content/apartments.ts` instead (`lib/website-words.ts`). Once the team edits a text in the admin, the website shows what they wrote.

## Videos

`content/videos.ts` lists every video and the second each room starts at. `scripts/videos.sh` holds all the cuts, so better copies from the client can go through the same steps. Videos have no sound, download only when they are close to the screen, and don't start by themselves for visitors who asked for less movement or are saving data.

## Logo

`components/logo.tsx` picks the logo for the whole site, the opening animation and the browser tab icon. Change its import to switch:

- `./logo-modern`: the black version, in use now.
- `./logo-real`: the client's own logo, in red and blue.

`components/logo-chevron.tsx` is the first logo, kept but not used.

## Credits

Every photo and video is the client's own. See [docs/credits.md](docs/credits.md) for how they were prepared.
