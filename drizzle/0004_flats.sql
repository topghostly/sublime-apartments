-- Flats: each apartment type is a listing with one or more flats, and every booking and block
-- sits in one. Existing apartments get one flat ("Flat 1") holding their blocks and bookings.
-- Safe to run twice: it was applied by hand before 0003 (post versions) was, and
-- `npm run db:migrate` will run it again after 0003.
CREATE TABLE IF NOT EXISTS "apartment_units" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"apartment_id" uuid NOT NULL,
	"name" text NOT NULL,
	"position" smallint DEFAULT 0 NOT NULL,
	CONSTRAINT "apartment_units_name" UNIQUE("apartment_id","name")
);
--> statement-breakpoint
ALTER TABLE "apartment_units" DROP CONSTRAINT IF EXISTS "apartment_units_apartment_id_apartments_id_fk";--> statement-breakpoint
ALTER TABLE "apartment_units" ADD CONSTRAINT "apartment_units_apartment_id_apartments_id_fk" FOREIGN KEY ("apartment_id") REFERENCES "public"."apartments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "apartments" ALTER COLUMN "city" SET DEFAULT 'Akure';--> statement-breakpoint
INSERT INTO "apartment_units" ("apartment_id", "name", "position")
	SELECT "id", 'Flat 1', 0 FROM "apartments" a
	WHERE NOT EXISTS (SELECT 1 FROM "apartment_units" u WHERE u."apartment_id" = a."id");--> statement-breakpoint
ALTER TABLE "blocks" ADD COLUMN IF NOT EXISTS "unit_id" uuid;--> statement-breakpoint
UPDATE "blocks" b SET "unit_id" = (
	SELECT u."id" FROM "apartment_units" u WHERE u."apartment_id" = b."apartment_id" ORDER BY u."position" LIMIT 1
) WHERE b."unit_id" IS NULL;--> statement-breakpoint
ALTER TABLE "blocks" ALTER COLUMN "unit_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "unit_id" uuid;--> statement-breakpoint
UPDATE "bookings" bk SET "unit_id" = (
	SELECT u."id" FROM "apartment_units" u WHERE u."apartment_id" = bk."apartment_id"
) WHERE bk."unit_id" IS NULL
	AND (SELECT count(*) FROM "apartment_units" u WHERE u."apartment_id" = bk."apartment_id") = 1;--> statement-breakpoint
ALTER TABLE "blocks" DROP CONSTRAINT IF EXISTS "blocks_unit_id_apartment_units_id_fk";--> statement-breakpoint
ALTER TABLE "blocks" ADD CONSTRAINT "blocks_unit_id_apartment_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "public"."apartment_units"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" DROP CONSTRAINT IF EXISTS "bookings_unit_id_apartment_units_id_fk";--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_unit_id_apartment_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "public"."apartment_units"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "bookings_unit_id_check_in_index" ON "bookings" USING btree ("unit_id","check_in");
