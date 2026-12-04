import { test } from 'node:test';
import assert from 'node:assert/strict';

import { PgDialect } from 'drizzle-orm/pg-core';

import {
  getStaleDeleteScope,
  getStaleSnapshotCondition,
  readReportedLaunchCount,
} from './stale-snapshots';

const dialect = new PgDialect();

const completeResponse = { launchCount: 3, reportedLaunchCount: 3 };

test('getStaleDeleteScope never deletes when the response has no launch years', () => {
  assert.deepEqual(
    getStaleDeleteScope({ writtenYears: [], launchCount: 0, reportedLaunchCount: 0 }),
    { kind: 'none' },
  );
});

test('getStaleDeleteScope never deletes when fewer launches arrived than PH reported', () => {
  assert.deepEqual(
    getStaleDeleteScope({ writtenYears: [2026], launchCount: 2, reportedLaunchCount: 5 }),
    { kind: 'none' },
  );
});

test('getStaleDeleteScope never deletes when PH did not report a launch total', () => {
  assert.deepEqual(
    getStaleDeleteScope({ writtenYears: [2026], launchCount: 2, reportedLaunchCount: null }),
    { kind: 'none' },
  );
});

test('getStaleDeleteScope deletes only unclaimed years outside a complete response', () => {
  assert.deepEqual(getStaleDeleteScope({ writtenYears: [2026, 2024], ...completeResponse }), {
    kind: 'unclaimed_years_not_in',
    years: [2026, 2024],
  });
});

test('getStaleSnapshotCondition is null when nothing may be deleted', () => {
  assert.equal(getStaleSnapshotCondition('maker', { kind: 'none' }), null);
});

test('getStaleSnapshotCondition keeps revealed years, goal years and written years', () => {
  const condition = getStaleSnapshotCondition('maker', {
    kind: 'unclaimed_years_not_in',
    years: [2026, 2024],
  });
  assert.ok(condition);

  const query = dialect.sqlToQuery(condition);
  assert.match(query.sql, /"wrap_snapshots"\."username" = \$1/);
  assert.match(query.sql, /"wrap_snapshots"\."year" not in \(\$2, \$3\)/);
  assert.match(query.sql, /"wrap_snapshots"\."revealed_at" is null/);
  assert.match(query.sql, /"wrap_snapshots"\."launch_goal" is null/);
  assert.deepEqual(query.params, ['maker', 2026, 2024]);
});

test('readReportedLaunchCount reads the made posts total', () => {
  assert.equal(readReportedLaunchCount({ totalCount: 4 }), 4);
});

test('readReportedLaunchCount is null when PH sends no usable total', () => {
  assert.equal(readReportedLaunchCount({ totalCount: undefined }), null);
  assert.equal(readReportedLaunchCount({ totalCount: '4' }), null);
  assert.equal(readReportedLaunchCount({ totalCount: -1 }), null);
  assert.equal(readReportedLaunchCount({ totalCount: 1.5 }), null);
});
