CREATE TYPE "public"."payment_method" AS ENUM('transfer', 'cash', 'card', 'paystack');--> statement-breakpoint
ALTER TYPE "public"."booking_source" ADD VALUE 'phone' BEFORE 'airbnb';--> statement-breakpoint
CREATE SEQUENCE "public"."booking_ref_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 2500 CACHE 1;--> statement-breakpoint
CREATE TABLE "payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booking_ref" text NOT NULL,
	"amount" bigint NOT NULL,
	"method" "payment_method" NOT NULL,
	"reference" text,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"recorded_by" uuid,
	"note" text,
	CONSTRAINT "payments_amount" CHECK ("payments"."amount" > 0)
);
--> statement-breakpoint
ALTER TABLE "apartments" ALTER COLUMN "price_per_night" SET DATA TYPE bigint;--> statement-breakpoint
ALTER TABLE "apartments" ALTER COLUMN "cleaning_fee" SET DATA TYPE bigint;--> statement-breakpoint
ALTER TABLE "apartments" ALTER COLUMN "caution_fee" SET DATA TYPE bigint;--> statement-breakpoint
ALTER TABLE "bookings" ALTER COLUMN "total" SET DATA TYPE bigint;--> statement-breakpoint
ALTER TABLE "apartments" ADD COLUMN "archived_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "hold_until" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "created_by" uuid;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_booking_ref_bookings_ref_fk" FOREIGN KEY ("booking_ref") REFERENCES "public"."bookings"("ref") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_recorded_by_users_id_fk" FOREIGN KEY ("recorded_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "payments_booking_ref_index" ON "payments" USING btree ("booking_ref");--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
-- Naira to kobo: amounts were whole naira, now they are kobo.
UPDATE "apartments" SET "price_per_night" = "price_per_night" * 100, "cleaning_fee" = "cleaning_fee" * 100, "caution_fee" = "caution_fee" * 100;--> statement-breakpoint
UPDATE "bookings" SET "total" = "total" * 100 WHERE "total" IS NOT NULL;--> statement-breakpoint
-- What each booking had been paid becomes one payment row, so 0002 can drop the old columns.
INSERT INTO "payments" ("booking_ref", "amount", "method", "reference", "received_at")
SELECT "ref", "paid"::bigint * 100, 'transfer', "payment_ref", "created_at" FROM "bookings" WHERE "paid" > 0;
