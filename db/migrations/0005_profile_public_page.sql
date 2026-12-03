ALTER TABLE "makers" ADD COLUMN "public_consent_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "wrap_snapshots" ADD COLUMN "name" text;--> statement-breakpoint
ALTER TABLE "wrap_snapshots" ADD COLUMN "headline" text;--> statement-breakpoint
ALTER TABLE "wrap_snapshots" ADD COLUMN "best_launch_thumbnail_url" text;--> statement-breakpoint
ALTER TABLE "wrap_snapshots" ADD COLUMN "revealed_at" timestamp with time zone;