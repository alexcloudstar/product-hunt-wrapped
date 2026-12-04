import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import LabelWithArrow from '../components/ui/LabelWithArrow';
import ProductHuntMark from '../components/ui/ProductHuntMark';
import StatGrid from '../components/ui/StatGrid';
import UpvoteBox from '../components/ui/UpvoteBox';

const STAT_BOX_CLASS_PREFIX = 'min-w-0';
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

test('a long stat value spans both columns so it is not truncated', () => {
  const markup = renderToStaticMarkup(
    createElement(StatGrid, { stats: [{ label: 'Global rank', value: '#1 of 1,234' }, ...STATS] }),
  );
  const boxes = markup.split('<div class="').slice(1);
  assert.ok(boxes[0].startsWith(STAT_BOX_CLASS_PREFIX));
  assert.ok(boxes[0].split('"')[0].includes('col-span-2'));
  assert.ok(!boxes[1].split('"')[0].includes('col-span-2'));
  assert.ok(!boxes[2].split('"')[0].includes('col-span-2'));
});

test('the upvote box is a span so it can sit inside a button', () => {
  for (const isActive of [true, false]) {
    const markup = renderToStaticMarkup(createElement(UpvoteBox, { count: '7', isActive }));
    assert.ok(markup.startsWith('<span'), String(isActive));
    assert.ok(!markup.includes('<div'), String(isActive));
  }
});

test('the upvote box draws its triangle with a lucide icon hidden from screen readers', () => {
  const markup = renderToStaticMarkup(createElement(UpvoteBox, { count: '7' }));
  assert.ok(markup.includes('lucide-triangle'));
  assert.ok(markup.includes('aria-hidden="true"'));
  assert.ok(!markup.includes('<polygon'));
});

test('a label with an arrow shows the text first and a hidden arrow icon after it', () => {
  const markup = renderToStaticMarkup(createElement(LabelWithArrow, { label: 'Wrap your own year' }));
  assert.ok(markup.startsWith('Wrap your own year<svg'));
  assert.ok(markup.includes('lucide-arrow-right'));
  assert.ok(markup.includes('aria-hidden="true"'));
});

test('the Product Hunt mark takes size and class like a lucide icon and hides from screen readers', () => {
  const markup = renderToStaticMarkup(
    createElement(ProductHuntMark, { size: 20, className: 'shrink-0' })
  );
  assert.ok(markup.startsWith('<svg'));
  assert.ok(markup.includes('width="20"'));
  assert.ok(markup.includes('height="20"'));
  assert.ok(markup.includes('shrink-0'));
  assert.ok(markup.includes('aria-hidden="true"'));
  assert.ok(markup.includes('<circle'));
});

test('the roadmap input placeholder reads at 4.5:1', () => {
  const source = readFileSync(join(process.cwd(), 'app/roadmap/Roadmap.tsx'), 'utf8');
  assert.ok(source.includes('placeholder:text-persona-ink/70'));
  assert.ok(!source.includes('placeholder:text-persona-ink/50'));
});
