CREATE SCHEMA IF NOT EXISTS "drizzle";

CREATE TABLE IF NOT EXISTS "drizzle"."__drizzle_migrations" (
  id SERIAL PRIMARY KEY,
  hash text NOT NULL,
  created_at bigint
);

INSERT INTO "drizzle"."__drizzle_migrations" ("hash", "created_at")
SELECT baseline.hash, baseline.created_at
FROM (VALUES
  ('f933baa1ff2f0d3425870ba5fd46bb211269ea4d6887fbfa1d56cec88a0792a1', 1766512306095),
  ('b47f42155b8a8239b2a51df4ff8ec0e752e3f385404a7d53d1b93b7b54a4fa93', 1766874582513),
  ('68e7ff090a03e090c25a68bde67911bb0dce47c9b03085f3b09159d91268d4d5', 1766874734943),
  ('2ac5d617c5d618e3c56358fe02297ed06b4b28e06f40ca8a5286f2eaeec12609', 1766876441137),
  ('d09483e977492c7f9de8d11ec400efe300f2ef82fce371a1f888458d7b119006', 1796232291560),
  ('2cb4b88d2011c67314381a1c3bf8ff158633f9abac559bd959be24e9b1d5d1fd', 1796286309292),
  ('14f1de85091c80ea4b0b5138cbd588dad26b481e6b4e1a63e0a1c5ce7e745ef5', 1796315043564)
) AS baseline (hash, created_at)
WHERE NOT EXISTS (
  SELECT 1 FROM "drizzle"."__drizzle_migrations" existing WHERE existing.hash = baseline.hash
);
