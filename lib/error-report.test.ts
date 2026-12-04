import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  ERROR_REPORT_EVENT,
  ERROR_REPORT_MAX_MESSAGE_LENGTH,
  ERROR_REPORT_UNKNOWN_MESSAGE,
  buildErrorReport,
  formatErrorReport,
} from './error-report';

const CONTEXT = {
  routerKind: 'App Router',
  routePath: '/u/[username]',
  routeType: 'render',
  renderSource: 'react-server-components',
  revalidateReason: undefined,
};

const REQUEST = {
  path: '/u/someone',
  method: 'GET',
};

const SENSITIVE_REQUEST = {
  path: '/api/auth/callback?code=secret-code&state=secret-state',
  method: 'GET',
  headers: {
    cookie: 'session=secret-cookie',
    authorization: 'Bearer secret-token',
  },
  body: 'secret-body',
};

test('reports message, digest, path, method and route context', () => {
  const error = Object.assign(new Error('boom'), { digest: '12345' });

  assert.deepEqual(buildErrorReport(error, REQUEST, CONTEXT), {
    event: ERROR_REPORT_EVENT,
    message: 'boom',
    digest: '12345',
    path: '/u/someone',
    method: 'GET',
    routerKind: 'App Router',
    routePath: '/u/[username]',
    routeType: 'render',
    renderSource: 'react-server-components',
  });
});

test('strips the query string and hash from the path', () => {
  const report = buildErrorReport(
    new Error('boom'),
    { path: '/api/auth/callback?code=abc&state=def#frag', method: 'GET' },
    CONTEXT,
  );

  assert.equal(report.path, '/api/auth/callback');
});

test('never includes headers, cookies, tokens, query values or body', () => {
  const line = formatErrorReport(new Error('boom'), SENSITIVE_REQUEST, CONTEXT);

  for (const secret of [
    'secret-code',
    'secret-state',
    'secret-cookie',
    'secret-token',
    'secret-body',
    'cookie',
    'authorization',
    'headers',
  ]) {
    assert.ok(!line.includes(secret), `leaked ${secret}`);
  }
});

test('only emits the allowed fields', () => {
  const contextWithExtras = { ...CONTEXT, extra: 'nope' };
  const report = buildErrorReport(new Error('boom'), SENSITIVE_REQUEST, contextWithExtras);

  assert.deepEqual(Object.keys(report).sort(), [
    'event',
    'message',
    'method',
    'path',
    'renderSource',
    'routePath',
    'routeType',
    'routerKind',
  ]);
});

test('reads a string thrown value', () => {
  assert.equal(buildErrorReport('plain failure', REQUEST, CONTEXT).message, 'plain failure');
});

test('uses a fallback message for values that are not errors or strings', () => {
  assert.equal(
    buildErrorReport({ nope: true }, REQUEST, CONTEXT).message,
    ERROR_REPORT_UNKNOWN_MESSAGE,
  );
  assert.equal(buildErrorReport(null, REQUEST, CONTEXT).message, ERROR_REPORT_UNKNOWN_MESSAGE);
});

test('truncates long messages', () => {
  const report = buildErrorReport(
    new Error('x'.repeat(ERROR_REPORT_MAX_MESSAGE_LENGTH + 50)),
    REQUEST,
    CONTEXT,
  );

  assert.equal(report.message.length, ERROR_REPORT_MAX_MESSAGE_LENGTH);
});

test('keeps only the first line of the message so query params are not logged', () => {
  const error = new Error(
    'Failed query: select 1 from users where id = $1\nparams: user-secret-id',
  );
  const report = buildErrorReport(error, REQUEST, CONTEXT);

  assert.equal(report.message, 'Failed query: select 1 from users where id = $1');
  assert.ok(!formatErrorReport(error, REQUEST, CONTEXT).includes('user-secret-id'));
});

test('omits digest when the error has none or a non-string one', () => {
  assert.equal(buildErrorReport(new Error('boom'), REQUEST, CONTEXT).digest, undefined);
  assert.equal(
    buildErrorReport(Object.assign(new Error('boom'), { digest: 42 }), REQUEST, CONTEXT).digest,
    undefined,
  );
});

test('omits renderSource when it is not set', () => {
  const report = buildErrorReport(new Error('boom'), REQUEST, {
    routerKind: 'App Router',
    routePath: '/api/thing',
    routeType: 'route',
  });

  assert.equal(report.renderSource, undefined);
});

test('formats one parseable JSON line', () => {
  const line = formatErrorReport(new Error('boom'), REQUEST, CONTEXT);

  assert.ok(!line.includes('\n'));
  assert.equal(JSON.parse(line).message, 'boom');
  assert.equal(JSON.parse(line).event, ERROR_REPORT_EVENT);
});
