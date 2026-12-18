# Admin dashboard (preview)

Date: 18 Dec 2026. Builds on handoff v2 section 6, with the changes below.

## Why now

The client should see the admin before we ask him for accounts (Neon, domain, Sanity). So every screen is built the way it will work, on sample data, with nothing saved.

## Changes from the handoff

- **Login is passkeys** (Face ID, fingerprint or screen lock), not email plus authenticator codes. The developer keeps a **master key** login on a separate, unlisted route, with a Telegram alert on every use.
- **Apartments are added in the admin**, with a full form (details, photos, prices, rules, Airbnb calendar link). When connected, text and photos go to Sanity and the Airbnb link goes to Neon, because Sanity Free datasets are public.
- Everyone with access is an admin. No roles until the client asks for them.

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
