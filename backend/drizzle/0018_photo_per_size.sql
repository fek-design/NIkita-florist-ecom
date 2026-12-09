-- A photo per size and a hero photo per bouquet (change photo-direction,
-- Felix 9 Dec). Today's main photo becomes the bouquet's Mellem photo, so
-- nothing changes for customers. Any further main photo (never shown: the
-- storefront showed only the first, and the back office keeps only one) is
-- kept as the bouquet's detail photo.
ALTER TYPE "public"."photo_role" ADD VALUE 'hero';--> statement-breakpoint
ALTER TABLE "occasion_photos" ADD COLUMN "tier" "tier";--> statement-breakpoint
UPDATE "occasion_photos" SET "tier" = 'mellem' WHERE "id" IN (SELECT DISTINCT ON ("occasion_id") "id" FROM "occasion_photos" WHERE "role" = 'main' ORDER BY "occasion_id", "sort_order", "id");--> statement-breakpoint
UPDATE "occasion_photos" SET "role" = 'detail' WHERE "role" = 'main' AND "tier" IS NULL;--> statement-breakpoint
ALTER TABLE "occasion_photos" ADD CONSTRAINT "occasion_photos_one_per_role_and_tier" UNIQUE NULLS NOT DISTINCT("occasion_id","role","tier");--> statement-breakpoint
ALTER TABLE "occasion_photos" ADD CONSTRAINT "occasion_photos_tier_role" CHECK (("occasion_photos"."role"::text <> 'main' or "occasion_photos"."tier" is not null) and ("occasion_photos"."role"::text <> 'hero' or "occasion_photos"."tier" is null));