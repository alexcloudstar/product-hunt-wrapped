import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import StatGrid from '../components/ui/StatGrid';
import UpvoteBox from '../components/ui/UpvoteBox';

const STATS = [
  { label: 'Launches', value: '12' },
  { label: 'Upvotes', value: '3,400' },
];

test('the stat grid is a description list with the label before the value', () => {
  const markup = renderToStaticMarkup(createElement(StatGrid, { stats: STATS }));
  assert.ok(markup.startsWith('<dl'));
  assert.ok(markup.endsWith('</dl>'));
  for (const stat of STATS) {
    const labelIndex = markup.indexOf(`>${stat.label}</dt>`);
    const valueIndex = markup.indexOf(`>${stat.value}</dd>`);
    assert.ok(labelIndex > -1, stat.label);
    assert.ok(valueIndex > labelIndex, stat.value);
  }
});

test('the stat grid still shows the value above the label', () => {
  const markup = renderToStaticMarkup(createElement(StatGrid, { stats: STATS }));
  assert.ok(markup.includes('flex-col-reverse'));
});

test('the upvote box is a span so it can sit inside a button', () => {
  for (const isActive of [true, false]) {
    const markup = renderToStaticMarkup(createElement(UpvoteBox, { count: '7', isActive }));
    assert.ok(markup.startsWith('<span'), String(isActive));
    assert.ok(!markup.includes('<div'), String(isActive));
  }
});

test('the roadmap input placeholder reads at 4.5:1', () => {
  const source = readFileSync(join(process.cwd(), 'app/roadmap/Roadmap.tsx'), 'utf8');
  assert.ok(source.includes('placeholder:text-persona-ink/70'));
  assert.ok(!source.includes('placeholder:text-persona-ink/50'));
});
