# Admin dashboard (preview)

Date: 18 Dec 2026. Builds on handoff v2 section 6, with the changes below.

## Why now

The client should see the admin before we ask him for accounts (Neon, domain, Sanity). So every screen is built the way it will work, on sample data, with nothing saved.

## Changes from the handoff

- **Login is passkeys** (Face ID, fingerprint or screen lock), not email plus authenticator codes. The developer keeps a **master key** login on a separate, unlisted route, with a Telegram alert on every use.
- **Apartments are added in the admin**, with a full form (details, photos, prices, rules, Airbnb calendar link). When connected, text and photos go to Sanity and the Airbnb link goes to Neon, because Sanity Free datasets are public.
- **Per-person permissions** instead of roles (decided 18 Dec): Bookings and calendar, Enquiries, Apartments, Blog, Money, Team. The owner ticks them for each person, so one person can hold any mix. Owners can do everything; there is always at least one. Only owners can give the Team permission.
- **Invite links only**: no open sign-up. The owner creates a one-time link (24 hours) with the person's permissions, and can change them any time.

## What passkeys need before they work

- A database for each person's passkey public keys and sign-in sessions (Neon).
- The final domain: a passkey only works on the domain it was created on, so passkeys made on localhost or a Vercel preview URL won't work on sublimeapartments.ng.
- Nothing to buy. Library: `@simplewebauthn/server` and `@simplewebauthn/browser`.

## Screens

| Path                                        | What it does                                                                    |
| ------------------------------------------- | ------------------------------------------------------------------------------- |
| `/admin/login`                              | Sign in with a passkey                                                          |
| `/admin/setup/[token]`                      | One-time link (24 hours) to create your first passkey                           |
| `/admin/key`                                | Master key sign-in (unlisted)                                                   |
| `/admin`                                    | Today: who is in, arrivals and departures, money owed, new enquiries            |
| `/admin/bookings`, `/admin/bookings/[ref]`  | All bookings; one booking with guest, stay and payment                          |
| `/admin/enquiries`, `/admin/enquiries/[id]` | Contact form messages; reply on WhatsApp                                        |
| `/admin/calendar`                           | Booked, Airbnb and blocked nights; block and unblock dates                      |
| `/admin/apartments`, `/new`, `/[slug]`      | List, add and edit apartments                                                   |
| `/admin/blog`                               | Posts, with a link to the blog editor (Sanity Studio at `/admin/studio`, later) |
| `/admin/team`                               | People with access, invite someone, reset or disable                            |
| `/admin/account`                            | Your own passkeys                                                               |

## Preview behaviour

- A banner on every screen: sample data, nothing is saved.
- Forms post to server actions that validate with the same schema the real version will use, then answer "Preview only, not saved." Connecting means replacing that answer with the database write.
- Admin pages render per request (as they will with sign-in), and "today" is the Lagos date.
- `/admin` is `noindex` and disallowed in robots.txt.

## Tested logic

`lib/admin/time.ts` (Lagos today), `lib/admin/bookings.ts` (in-house, arrivals, departures, upcoming, occupancy, owed), `lib/admin/schemas.ts` (apartment, block, invite).

## Connected (18 Dec)

The admin now runs on Neon: Lakebase Postgres for data and sign-in, Object Storage for apartment photos. The demo uses the developer's own Neon project; it moves to the client's account after the demo.

- **Database**: Drizzle schema in `lib/db/schema.ts`, migrations in `drizzle/`. node-postgres over the pooled URL, with `attachDatabasePool` for Vercel. `npm run db:migrate` (direct URL), `npm run db:seed` (demo data; refuses to replace bookings it didn't make).
- **Photos**: bucket `apartment-photos` (public read). The browser resizes to WebP (2400 px) and uploads with a 10-minute signed link; the database stores the key. Pages only show photos through `next/image`, never straight from the bucket, because the Free plan suspends the whole project past 5 GB of egress a month.
- **Website data** is cached (`use cache`, tag `apartments`) and refreshed by `updateTag` whenever an apartment, booking or block changes. The Airbnb calendar link never reaches the website.
- **Sign-in**: passkeys (`@simplewebauthn`), discoverable credentials, single-use challenges in the database. Session cookie holds a random token; only its SHA-256 is stored. Sessions are fixed from sign-in (no sliding window): passkey sessions last 1 day, master-key sessions 2 hours. Expired sessions are deleted at each sign-in. `proxy.ts` sends visitors without a session cookie straight to sign-in; every page and action still checks the session and permission on the server.
- **First owner**: `npm run admin:invite -- --name "…" --email … --owner` prints a setup link. Everyone else is invited from the Team page.
- **Master key**: `npm run admin:master-key` prints a new key once and the hash for `ADMIN_MASTER_KEY_HASH`. Every attempt alerts Telegram when `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are set.
- **Contact form** saves to Enquiries. Phone is required (replies go out on WhatsApp); email is optional.
- **Loading**: every admin route and the public apartment pages have skeletons shaped like the page; photos fade in over a shimmer.

### Moving to the client's account

1. Client creates a Neon project in AWS Europe (Frankfurt), with a `public_read` bucket `apartment-photos`. Ideally put the bucket in a second project, so heavy photo traffic can never suspend the database.
2. `neon init` against the new project, `neon deploy`, `npm run db:migrate`.
3. Vercel: `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `STORAGE_*`, `APP_URL` (the real domain), `ADMIN_MASTER_KEY_HASH`. See `.env.example`.
4. `npm run admin:invite -- … --owner` for the client. Passkeys made on the demo URL won't work on the new domain, so everyone makes a new one from a fresh link.
