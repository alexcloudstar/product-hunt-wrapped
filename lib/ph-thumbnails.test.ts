import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  THUMBNAILS_QUERY_NAME,
  buildThumbnailsQuery,
  buildThumbnailsVariables,
  classifyThumbnailResponse,
  readThumbnailUrls,
} from './ph-thumbnails';

const LAUNCH_IDS = ['1', '2'];
const ALL_NULL_THUMBNAILS = { '1': null, '2': null };
const GOOD_BODY = {
  data: {
    p0: { thumbnail: { url: 'https://ph-files.imgix.net/a.png' } },
    p1: { thumbnail: { url: 'b' } },
  },
};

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
      data: {
        p0: { thumbnail: { url: 5 } },
        p1: { thumbnail: null },
        p2: { thumbnail: { url: '' } },
      },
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

describe('classifyThumbnailResponse', () => {
  it('fails with all-null thumbnails on a 500', () => {
    assert.deepEqual(classifyThumbnailResponse(LAUNCH_IDS, 500, undefined), {
      thumbnails: ALL_NULL_THUMBNAILS,
      isFetchOk: false,
    });
  });

  it('fails with all-null thumbnails on a 429', () => {
    assert.deepEqual(classifyThumbnailResponse(LAUNCH_IDS, 429, GOOD_BODY), {
      thumbnails: ALL_NULL_THUMBNAILS,
      isFetchOk: false,
    });
  });

  it('fails with all-null thumbnails on a 200 that carries errors', () => {
    const body = { ...GOOD_BODY, errors: [{ message: 'complexity' }] };
    assert.deepEqual(classifyThumbnailResponse(LAUNCH_IDS, 200, body), {
      thumbnails: ALL_NULL_THUMBNAILS,
      isFetchOk: false,
    });
  });

  it('fails with all-null thumbnails on a 200 whose data is null or missing', () => {
    for (const body of [{ data: null }, {}]) {
      assert.deepEqual(classifyThumbnailResponse(LAUNCH_IDS, 200, body), {
        thumbnails: ALL_NULL_THUMBNAILS,
        isFetchOk: false,
      });
    }
  });

  it('succeeds on a 200 with a null post and gives that id null', () => {
    const body = { data: { p0: { thumbnail: { url: 'a' } }, p1: null } };
    assert.deepEqual(classifyThumbnailResponse(LAUNCH_IDS, 200, body), {
      thumbnails: { '1': 'a', '2': null },
      isFetchOk: true,
    });
  });

  it('succeeds on a 200 whose post has a null thumbnail and gives that id null', () => {
    const body = { data: { p0: { thumbnail: null }, p1: { thumbnail: { url: 'b' } } } };
    assert.deepEqual(classifyThumbnailResponse(LAUNCH_IDS, 200, body), {
      thumbnails: { '1': null, '2': 'b' },
      isFetchOk: true,
    });
  });

  it('maps every url on a good 200 body', () => {
    assert.deepEqual(classifyThumbnailResponse(LAUNCH_IDS, 200, GOOD_BODY), {
      thumbnails: { '1': 'https://ph-files.imgix.net/a.png', '2': 'b' },
      isFetchOk: true,
    });
  });
});
