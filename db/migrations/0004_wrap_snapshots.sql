CREATE TABLE "wrap_snapshots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" varchar(255) NOT NULL,
	"year" integer NOT NULL,
	"avatar_url" text,
	"launches" integer NOT NULL,
	"votes_received" integer NOT NULL,
	"comments" integer NOT NULL,
	"number_one_count" integer NOT NULL,
	"best_daily_rank" integer,
	"best_yearly_rank" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "makers" ADD COLUMN "leaderboard_opt_out" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "wrap_snapshots_username_year_idx" ON "wrap_snapshots" USING btree ("username","year");