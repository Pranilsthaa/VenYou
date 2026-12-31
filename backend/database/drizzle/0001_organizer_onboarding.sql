ALTER TABLE "members" ADD COLUMN "role" text DEFAULT 'STAFF' NOT NULL;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "type" text;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "logo" "bytea";--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "contact_email" text;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "phone" text;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "city" text;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "address" text;--> statement-breakpoint
ALTER TABLE "organizations" ADD COLUMN "website" text;--> statement-breakpoint
CREATE UNIQUE INDEX "organizations_name_normalized" ON "organizations" USING btree (lower(btrim(regexp_replace("name", '[[:space:]]+', ' ', 'g'))));--> statement-breakpoint
ALTER TABLE "members" ADD CONSTRAINT "members_role_valid" CHECK ("members"."role" in ('OWNER','ADMIN','STAFF'));