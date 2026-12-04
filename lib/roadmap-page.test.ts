import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const ROOT = process.cwd();
const PAGE_FILE = 'app/roadmap/page.tsx';
const SERVER_FILES = [
  PAGE_FILE,
  'components/roadmap/Roadmap.tsx',
  'components/roadmap/RoadmapFooter.tsx',
];
const CLIENT_DIRECTIVE = "'use client'";
const LITERAL_REVALIDATE = /^export const revalidate = (\d+);$/m;
const MAX_STALE_SECONDS = 3600;

const readSource = (file: string): string => readFileSync(join(ROOT, file), 'utf8');

describe('roadmap page', () => {
  it('revalidates on a literal interval so Next can read it at build time', () => {
    const match = readSource(PAGE_FILE).match(LITERAL_REVALIDATE);
    assert.ok(match, 'revalidate must be a plain number literal');
    const seconds = Number(match[1]);
    assert.ok(seconds > 0);
    assert.ok(seconds <= MAX_STALE_SECONDS);
  });

  for (const file of SERVER_FILES) {
    it(`${file} stays a server component`, () => {
      assert.ok(!readSource(file).includes(CLIENT_DIRECTIVE));
    });
  }
});
