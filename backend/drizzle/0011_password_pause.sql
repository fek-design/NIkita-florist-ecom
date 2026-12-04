ALTER TABLE "owner" ADD COLUMN "failed_logins" smallint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "owner" ADD COLUMN "failed_since" timestamp with time zone;