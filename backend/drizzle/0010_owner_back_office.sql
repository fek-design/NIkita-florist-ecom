CREATE TYPE "public"."code_purpose" AS ENUM('sign_in', 'email_change');--> statement-breakpoint
CREATE TYPE "public"."print_kind" AS ENUM('slip', 'copy', 'morning');--> statement-breakpoint
ALTER TYPE "public"."payment_state" ADD VALUE 'unpaid';--> statement-breakpoint
CREATE TABLE "auth_challenges" (
	"challenge" text PRIMARY KEY NOT NULL,
	"purpose" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "login_codes" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "login_codes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"purpose" "code_purpose" NOT NULL,
	"code_hash" text NOT NULL,
	"new_email" text,
	"attempts" smallint DEFAULT 0 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "owner" (
	"id" smallint PRIMARY KEY DEFAULT 1 NOT NULL,
	"login_email" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "owner_single_row" CHECK ("owner"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE "passkeys" (
	"id" text PRIMARY KEY NOT NULL,
	"public_key" "bytea" NOT NULL,
	"counter" integer DEFAULT 0 NOT NULL,
	"transports" text[] DEFAULT '{}'::text[] NOT NULL,
	"name" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_used_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "photo_files" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "photo_files_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"data" "bytea" NOT NULL,
	"content_type" text NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"byte_size" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "photo_files_size" CHECK ("photo_files"."byte_size" between 1 and 1048576),
	CONSTRAINT "photo_files_type" CHECK ("photo_files"."content_type" in ('image/jpeg', 'image/png', 'image/webp'))
);
--> statement-breakpoint
CREATE TABLE "print_jobs" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "print_jobs_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"kind" "print_kind" NOT NULL,
	"order_id" integer,
	"for_date" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone,
	"printed_at" timestamp with time zone,
	CONSTRAINT "print_jobs_has_subject" CHECK (("print_jobs"."kind" = 'morning') = ("print_jobs"."for_date" is not null and "print_jobs"."order_id" is null))
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"passkey_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "shop_details" (
	"id" smallint PRIMARY KEY DEFAULT 1 NOT NULL,
	"name" text NOT NULL,
	"street" text NOT NULL,
	"postcode" char(4) NOT NULL,
	"town" text NOT NULL,
	"phone" text NOT NULL,
	"email" text NOT NULL,
	"cvr" text,
	"facebook_url" text,
	"orders_email" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "shop_details_single_row" CHECK ("shop_details"."id" = 1)
);
--> statement-breakpoint
ALTER TABLE "occasion_photos" ADD COLUMN "file_id" integer;--> statement-breakpoint
ALTER TABLE "occasions" ADD COLUMN "is_funeral" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "shop_settings" ADD COLUMN "funeral_capacity" integer DEFAULT 10 NOT NULL;--> statement-breakpoint
ALTER TABLE "shop_settings" ADD COLUMN "featured_occasion_id" integer;--> statement-breakpoint
ALTER TABLE "print_jobs" ADD CONSTRAINT "print_jobs_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "print_jobs_waiting_idx" ON "print_jobs" USING btree ("printed_at","created_at");--> statement-breakpoint
ALTER TABLE "occasion_photos" ADD CONSTRAINT "occasion_photos_file_id_photo_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."photo_files"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shop_settings" ADD CONSTRAINT "shop_settings_featured_occasion_id_occasions_id_fk" FOREIGN KEY ("featured_occasion_id") REFERENCES "public"."occasions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
-- The shop's details in one place (DD-44), from the constants used until now;
-- the owner edits them in "Butiksoplysninger" from here on.
INSERT INTO "shop_details" ("id", "name", "street", "postcode", "town", "phone", "email", "orders_email")
VALUES (1, 'Nikita Nielsen', 'Tuse Byvej 94', '4300', 'Tuse', '+45 28 25 74 13', 'Nikita_nielsen@hotmail.com', 'Nikita_nielsen@hotmail.com')
ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
-- Bisættelse counts as a funeral (DD-43).
UPDATE "occasions" SET "is_funeral" = true WHERE "slug" = 'bisaettelse';
