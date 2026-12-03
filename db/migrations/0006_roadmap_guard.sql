ALTER TABLE "upvotes" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpoint
DO $$
BEGIN
	IF NOT EXISTS (
		SELECT 1 FROM pg_constraint
		WHERE conrelid = 'public.upvotes'::regclass AND contype = 'p'
	) THEN
		ALTER TABLE "upvotes" ADD CONSTRAINT "upvotes_pkey" PRIMARY KEY ("id");
	END IF;
END $$;--> statement-breakpoint
ALTER TABLE "suggestions" ADD COLUMN IF NOT EXISTS "author_hash" varchar(64);--> statement-breakpoint
ALTER TABLE "upvotes" ADD COLUMN IF NOT EXISTS "voter_hash" varchar(64);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "suggestions_author_hash_created_at_idx" ON "suggestions" USING btree ("author_hash","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "upvotes_suggestion_id_voter_hash_idx" ON "upvotes" USING btree ("suggestion_id","voter_hash");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "upvotes_voter_hash_created_at_idx" ON "upvotes" USING btree ("voter_hash","created_at");