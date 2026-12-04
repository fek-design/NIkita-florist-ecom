CREATE TABLE "known_devices" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_used_at" timestamp with time zone DEFAULT now() NOT NULL,
	"failed_logins" smallint DEFAULT 0 NOT NULL,
	"failed_since" timestamp with time zone
);
