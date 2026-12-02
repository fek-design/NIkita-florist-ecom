ALTER TABLE "shop_settings" ADD COLUMN "next_day_cutoff" time;--> statement-breakpoint
-- Felix, 2 Dec: orders for the next day by 18:00 the day before.
UPDATE "shop_settings" SET "next_day_cutoff" = '18:00';
