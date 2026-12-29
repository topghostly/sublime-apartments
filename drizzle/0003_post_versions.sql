CREATE TYPE "public"."post_version_kind" AS ENUM('draft', 'published', 'restored');--> statement-breakpoint
CREATE TABLE "post_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"post_id" text NOT NULL,
	"kind" "post_version_kind" NOT NULL,
	"form" jsonb NOT NULL,
	"fingerprint" text NOT NULL,
	"saved_by" uuid,
	"saved_by_name" text,
	"restored_from" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "post_versions" ADD CONSTRAINT "post_versions_saved_by_users_id_fk" FOREIGN KEY ("saved_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "post_versions_post_id_updated_at_index" ON "post_versions" USING btree ("post_id","updated_at");