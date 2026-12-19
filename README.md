# Sublime Apartments

Website and admin for Sublime Apartments, serviced short-let apartments in Lekki Phase 1, Lagos.

Guests browse the apartments, check live availability and send a booking request on WhatsApp with their dates and the price already filled in. The team runs bookings, payments, enquiries, the calendar, apartment listings and the blog from a private admin that signs in with passkeys.

## What's in it

**Website**

- Home page with a video hero, date search, gallery and an intro animation on the first visit
- Apartment pages with photos, amenities, house rules, a live availability calendar and a booking card that works out the price, including the cleaning fee and caution deposit
- Dates live in the address, so a guest can share a link with their stay already chosen
- Guides for guests (airport to Lekki, getting around Lagos and more), a blog with an RSS feed, plus about, contact, privacy and terms pages
- Sitemap, robots and generated Open Graph images for link previews

**Admin** (`/admin`)

- Overview of upcoming check-ins and check-outs
- Bookings with payments in kobo, holds that expire and a guard against double booking
- Enquiries from the contact form
- Calendar with date blocking
- Apartments: add, edit, hide and archive, with photos in object storage
- Team: invite people with a one-time setup link and choose which areas each person can use
- Sign-in with passkeys only (Face ID, fingerprint, screen lock or PIN). Sessions last one day and are checked on the server for every page and action

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Cache Components) and React 19
- TypeScript, Tailwind CSS 4, Motion
- [Neon](https://neon.tech) Postgres with [Drizzle ORM](https://orm.drizzle.team), Neon Object Storage for photos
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

## Scripts

| Command                    | What it does                                      |
| -------------------------- | ------------------------------------------------- |
| `npm run dev`              | Development server                                |
| `npm run build`            | Production build                                  |
| `npm test`                 | Unit tests (Vitest)                               |
| `npm run lint`             | ESLint                                            |
| `npm run format`           | Format everything with Prettier                   |
| `npm run db:generate`      | New migration from changes to `lib/db/schema.ts`  |
| `npm run db:migrate`       | Apply migrations                                  |
| `npm run db:seed`          | Load demo data. Refuses to run over real bookings |
| `npm run admin:invite`     | Setup link for a new admin, from the terminal     |
| `npm run admin:master-key` | New developer master key                          |
| `npm run og`               | Regenerate the Open Graph images                  |

## Project layout

```
app/(site)/        public website
app/admin/         admin: (auth) sign-in and setup, (panel) everything behind sign-in
components/        UI, grouped by area
content/           site copy, guides and blog posts
lib/auth/          sessions, passkey relying party, permissions
lib/db/            Drizzle schema and database connection
lib/data/          queries used by pages
drizzle/           SQL migrations
scripts/           seed, invite and master key
```

## Credits

Photos are from Unsplash and the hero video from Coverr, both under licences that allow commercial use. Each one is listed in [docs/credits.md](docs/credits.md).
