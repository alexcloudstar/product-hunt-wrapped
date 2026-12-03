ALTER TABLE "wrap_snapshots" ADD COLUMN IF NOT EXISTS "launch_goal" integer;--> statement-breakpoint
DO $$
BEGIN
	IF NOT EXISTS (
		SELECT 1 FROM pg_constraint
		WHERE conrelid = 'public.wrap_snapshots'::regclass
			AND conname = 'wrap_snapshots_launch_goal_range'
	) THEN
		ALTER TABLE "wrap_snapshots" ADD CONSTRAINT "wrap_snapshots_launch_goal_range" CHECK ("wrap_snapshots"."launch_goal" BETWEEN 0 AND 99);
	END IF;
END $$;
