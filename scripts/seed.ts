/**
 * Demo data for the admin and the website: the three unit types with their photos,
 * bookings, a block and enquiries. Run with `npm run db:seed`.
 *
 * Re-runnable: it replaces apartments, bookings, payments, blocks and enquiries, and uploads the photos
 * to the `apartment-photos` bucket. People, passkeys and sessions are never touched.
 * It refuses to run if the database holds bookings the seed didn't make, so it can't wipe a
 * live site by accident. `--force` overrides that, and should never be used on the client's.
 */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import net from "node:net";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { notInArray, sql } from "drizzle-orm";
import { DeleteObjectsCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import * as schema from "../lib/db/schema";
import { strictSsl } from "../lib/db/url";
import { apartments as sampleApartments } from "../content/apartments";
import { demoBlocks, demoBookings, demoEnquiries } from "../lib/admin/demo";

const env = process.env;
const force = process.argv.includes("--force");

// Slow links: give each database address two seconds, not 250 ms.
net.setDefaultAutoSelectFamilyAttemptTimeout(2_000);

const pool = new Pool({
  connectionString: strictSsl(env.DATABASE_URL_UNPOOLED ?? env.DATABASE_URL),
});
const db = drizzle({ client: pool, schema, casing: "snake_case" });

const s3 = new S3Client({
  endpoint: env.STORAGE_ENDPOINT ?? env.AWS_ENDPOINT_URL_S3,
  region: env.STORAGE_REGION ?? env.AWS_REGION ?? "eu-central-1",
  credentials: {
    accessKeyId: (env.STORAGE_ACCESS_KEY_ID ?? env.AWS_ACCESS_KEY_ID)!,
    secretAccessKey: (env.STORAGE_SECRET_ACCESS_KEY ?? env.AWS_SECRET_ACCESS_KEY)!,
  },
  forcePathStyle: true,
});

const BUCKET = "apartment-photos";
const seedRefs = demoBookings.map((b) => b.ref);

async function main() {
  const foreign = await db
    .select({ ref: schema.bookings.ref })
    .from(schema.bookings)
    .where(notInArray(schema.bookings.ref, seedRefs))
    .limit(1);
  if (foreign.length && !force) {
    throw new Error(
      `Found booking ${foreign[0].ref}, which the seed didn't make. Refusing to replace real data.`,
    );
  }

  console.log("Clearing apartments, bookings, blocks and enquiries…");
  await db.execute(
    sql`truncate table ${schema.payments}, ${schema.apartmentPhotos}, ${schema.blocks}, ${schema.bookings}, ${schema.enquiries}, ${schema.apartmentUnits}, ${schema.apartments} restart identity cascade`,
  );

  const ids = new Map<string, string>();
  const flatIds = new Map<string, { id: string; name: string }[]>();
  const keep = new Set<string>();
  for (const [position, a] of sampleApartments.entries()) {
    const [row] = await db
      .insert(schema.apartments)
      .values({
        slug: a.slug,
        name: a.name,
        area: a.area,
        city: a.city,
        tagline: a.tagline,
        summary: a.summary,
        description: a.description,
        pricePerNight: a.pricePerNight,
        cleaningFee: a.cleaningFee,
        cautionFee: a.cautionFee,
        minNights: a.minNights,
        maxGuests: a.maxGuests,
        bedrooms: a.bedrooms,
        beds: a.beds,
        bathrooms: a.bathrooms,
        sizeSqm: a.sizeSqm,
        amenities: a.amenities,
        houseRules: a.houseRules,
        checkIn: a.checkIn,
        checkOut: a.checkOut,
        listed: true,
        position,
      })
      .returning({ id: schema.apartments.id });
    ids.set(a.slug, row.id);
    const flats = await db
      .insert(schema.apartmentUnits)
      .values(
        (a.flats ?? [{ name: "Flat 1" }]).map((f, i) => ({ apartmentId: row.id, name: f.name, position: i })),
      )
      .returning({ id: schema.apartmentUnits.id, name: schema.apartmentUnits.name });
    flatIds.set(a.slug, flats);

    console.log(`Uploading ${a.images.length} photos for ${a.name}…`);
    const photos = await Promise.all(
      a.images.map(async (img, i) => {
        const body = await readFile(path.join(process.cwd(), "public", img.src));
        // The name carries a hash of the bytes: /photos/<key> is cached for a year, so a
        // changed photo must get a new key.
        const hash = createHash("sha256").update(body).digest("hex").slice(0, 10);
        const key = `apartments/seed-${a.slug}/${path.parse(img.src).name}-${hash}.webp`;
        await s3.send(
          new PutObjectCommand({
            Bucket: BUCKET,
            Key: key,
            Body: body,
            ContentType: "image/webp",
            CacheControl: "public, max-age=31536000, immutable",
          }),
        );
        keep.add(key);
        return { apartmentId: row.id, key, alt: img.alt, position: i };
      }),
    );
    await db.insert(schema.apartmentPhotos).values(photos);
  }

  const apartmentId = (slug: string) => {
    const id = ids.get(slug);
    if (!id) throw new Error(`No apartment ${slug}`);
    return id;
  };
  /** The flat a demo stay names, or the only flat when the apartment has just one. */
  const unitId = (slug: string, name?: string) => {
    const flats = flatIds.get(slug) ?? [];
    if (!name) return flats.length === 1 ? flats[0].id : null;
    const flat = flats.find((f) => f.name === name);
    if (!flat) throw new Error(`No ${name} in ${slug}`);
    return flat.id;
  };

  await db.insert(schema.bookings).values(
    demoBookings.map((b) => ({
      ref: b.ref,
      apartmentId: apartmentId(b.apartment),
      unitId: b.status === "cancelled" ? null : unitId(b.apartment, b.unitName),
      checkIn: b.checkIn,
      checkOut: b.checkOut,
      guests: b.guests,
      source: b.source,
      status: b.status,
      guestName: b.guest?.name,
      guestPhone: b.guest?.phone,
      guestEmail: b.guest?.email,
      total: b.total,
      note: b.note,
      createdAt: new Date(b.createdAt),
    })),
  );

  // What each demo guest paid, as one bank transfer on the day they booked. No references:
  // there are no real transfers behind the demo.
  await db.insert(schema.payments).values(
    demoBookings
      .filter((b) => b.paid > 0)
      .map((b) => ({
        bookingRef: b.ref,
        amount: b.paid,
        method: "transfer" as const,
        receivedAt: new Date(b.createdAt),
      })),
  );

  await db.insert(schema.blocks).values(
    demoBlocks.map((b) => ({
      apartmentId: apartmentId(b.apartment),
      unitId: unitId(b.apartment, b.unitName)!,
      from: b.from,
      to: b.to,
      reason: b.reason,
      note: b.note,
    })),
  );

  await db.insert(schema.enquiries).values(
    demoEnquiries.map((e) => ({
      name: e.name,
      phone: e.phone,
      email: e.email,
      checkIn: e.checkIn,
      checkOut: e.checkOut,
      guests: e.guests,
      message: e.message,
      status: e.status,
      receivedAt: new Date(e.receivedAt),
    })),
  );

  // Photos uploaded since the last seed now belong to nothing: remove them from the bucket.
  const listed = await s3.send(new ListObjectsV2Command({ Bucket: BUCKET, Prefix: "apartments/" }));
  const stale = (listed.Contents ?? []).map((o) => o.Key!).filter((k) => !keep.has(k));
  if (stale.length) {
    await s3.send(
      new DeleteObjectsCommand({
        Bucket: BUCKET,
        Delete: { Objects: stale.map((Key) => ({ Key })), Quiet: true },
      }),
    );
    console.log(`Removed ${stale.length} photo${stale.length === 1 ? "" : "s"} no longer used.`);
  }

  // One example teammate with only the Blog permission, to show how access works.
  // Invited but without a setup link: the owner sends one from the Team page.
  await db
    .insert(schema.users)
    .values({ name: "Blessing Okafor", email: "blessing@example.com", permissions: ["blog"] })
    .onConflictDoNothing({ target: schema.users.email });

  console.log(
    `Seeded ${sampleApartments.length} apartments, ${demoBookings.length} bookings, ${demoBlocks.length} block, ${demoEnquiries.length} enquiries and 1 example teammate.`,
  );
  // Pages keep a cached copy of the apartments for up to an hour, and the seed bypasses the
  // admin's save button, which is what normally clears it.
  console.log("Restart `npm run dev` (or redeploy) so the website shows the new data.");
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
