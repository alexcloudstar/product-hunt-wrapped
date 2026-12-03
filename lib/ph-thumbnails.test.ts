import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  THUMBNAILS_QUERY_NAME,
  buildThumbnailsQuery,
  buildThumbnailsVariables,
  readThumbnailUrls,
} from './ph-thumbnails';

describe('buildThumbnailsQuery', () => {
  it('names the operation and declares one ID variable per launch', () => {
    const query = buildThumbnailsQuery(['1', '2']);
    assert.ok(query.startsWith(`query ${THUMBNAILS_QUERY_NAME}($id0: ID!, $id1: ID!)`));
  });

  it('aliases one post lookup per id and selects the thumbnail url', () => {
    const query = buildThumbnailsQuery(['1', '2']);
    assert.ok(query.includes('p0: post(id: $id0)'));
    assert.ok(query.includes('p1: post(id: $id1)'));
    assert.equal(query.split('thumbnail { url }').length - 1, 2);
  });

  it('never puts the ids in the query text', () => {
    const query = buildThumbnailsQuery(['987654', '123456']);
    assert.equal(query.includes('987654'), false);
    assert.equal(query.includes('123456'), false);
  });

  it('throws when there are no ids', () => {
    assert.throws(() => buildThumbnailsQuery([]));
  });
});

describe('buildThumbnailsVariables', () => {
  it('maps each id to its numbered variable', () => {
    assert.deepEqual(buildThumbnailsVariables(['1', '2']), { id0: '1', id1: '2' });
  });
});

describe('readThumbnailUrls', () => {
  it('maps launch ids to urls and null for a missing post', () => {
    const body = { data: { p0: { thumbnail: { url: 'a' } }, p1: null } };
    assert.deepEqual(readThumbnailUrls(['1', '2'], body), { '1': 'a', '2': null });
  });

  it('gives null for a malformed thumbnail', () => {
    const body = {
      data: { p0: { thumbnail: { url: 5 } }, p1: { thumbnail: null }, p2: { thumbnail: { url: '' } } },
    };
    assert.deepEqual(readThumbnailUrls(['1', '2', '3'], body), { '1': null, '2': null, '3': null });
  });

  it('gives all null for a non-object body', () => {
    assert.deepEqual(readThumbnailUrls(['1', '2'], 'nope'), { '1': null, '2': null });
    assert.deepEqual(readThumbnailUrls(['1', '2'], null), { '1': null, '2': null });
  });

  it('gives all null when data is missing', () => {
    assert.deepEqual(readThumbnailUrls(['1'], { errors: [] }), { '1': null });
  });
});
