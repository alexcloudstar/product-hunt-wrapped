import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { AVATAR_SIZE_STYLES } from '@/lib/styles/avatar-styles';
import { SUGGESTION_INPUT_CLASS } from '@/lib/styles/roadmap-styles';
import { toClasses } from '@/test-support/test-helpers';

import Avatar from '../components/ui/Avatar';
import LabelWithArrow from '../components/ui/LabelWithArrow';
import ProductHuntMark from '../components/ui/ProductHuntMark';
import StatGrid from '../components/ui/StatGrid';
import UpvoteBox from '../components/ui/UpvoteBox';

const AVATAR_SRC = '/avatar.png';
const AVATAR_ALT = 'Avatar of @maker';
const EXTRA_CLASS = 'ring-2';
const HIDDEN_STAT_CLASS = 'lg:hidden';
const LONG_STAT = { label: 'Global rank', value: '#1 of 1,234' };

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

const getItemClasses = (markup: string): string[] =>
  markup
    .split('<div class="')
    .slice(1)
    .map(item => item.split('"')[0]);

test('the caption stat grid never widens a long value and keeps value above label', () => {
  const markup = renderToStaticMarkup(
    createElement(StatGrid, { stats: [LONG_STAT, ...STATS], variant: 'caption' }),
  );
  assert.ok(markup.startsWith('<dl'));
  for (const itemClass of getItemClasses(markup)) {
    assert.ok(!toClasses(itemClass).includes('col-span-2'), itemClass);
    assert.ok(toClasses(itemClass).includes('flex-col-reverse'), itemClass);
  }
});

test('the caption stat grid looks different from the boxed one', () => {
  const boxed = renderToStaticMarkup(createElement(StatGrid, { stats: STATS }));
  const caption = renderToStaticMarkup(
    createElement(StatGrid, { stats: STATS, variant: 'caption' }),
  );
  assert.notEqual(boxed, caption);
});

test('a stat can carry its own class, such as hiding it on desktop', () => {
  const markup = renderToStaticMarkup(
    createElement(StatGrid, {
      stats: [{ ...STATS[0], className: HIDDEN_STAT_CLASS }, STATS[1]],
      variant: 'caption',
    }),
  );
  const [first, second] = getItemClasses(markup).map(toClasses);
  assert.ok(first.includes(HIDDEN_STAT_CLASS));
  assert.ok(!second.includes(HIDDEN_STAT_CLASS));
});

test('an avatar without a photo is a hidden placeholder at the requested size', () => {
  const markup = renderToStaticMarkup(
    createElement(Avatar, { src: null, size: 'sm', className: EXTRA_CLASS }),
  );
  assert.ok(markup.startsWith('<span'));
  assert.ok(markup.includes('aria-hidden="true"'));
  for (const name of [...toClasses(AVATAR_SIZE_STYLES.sm.className), EXTRA_CLASS]) {
    assert.ok(markup.includes(name), name);
  }
});

test('an avatar photo renders at its pixel size, cropped, with the given alt text', () => {
  const markup = renderToStaticMarkup(
    createElement(Avatar, { src: AVATAR_SRC, size: 'xl', alt: AVATAR_ALT }),
  );
  const { px } = AVATAR_SIZE_STYLES.xl;
  assert.ok(markup.startsWith('<img'));
  assert.ok(markup.includes(`alt="${AVATAR_ALT}"`));
  assert.ok(markup.includes(`width="${px}"`));
  assert.ok(markup.includes(`height="${px}"`));
  assert.ok(markup.includes('object-cover'));
});

test('an avatar is decorative unless alt text is given', () => {
  const markup = renderToStaticMarkup(createElement(Avatar, { src: AVATAR_SRC, size: 'md' }));
  assert.ok(markup.includes('alt=""'));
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
  const markup = renderToStaticMarkup(
    createElement(LabelWithArrow, { label: 'Wrap your own year' }),
  );
  assert.ok(markup.startsWith('Wrap your own year<svg'));
  assert.ok(markup.includes('lucide-arrow-right'));
  assert.ok(markup.includes('aria-hidden="true"'));
});

test('the Product Hunt mark takes size and class like a lucide icon and hides from screen readers', () => {
  const markup = renderToStaticMarkup(
    createElement(ProductHuntMark, { size: 20, className: 'shrink-0' }),
  );
  assert.ok(markup.startsWith('<svg'));
  assert.ok(markup.includes('width="20"'));
  assert.ok(markup.includes('height="20"'));
  assert.ok(markup.includes('shrink-0'));
  assert.ok(markup.includes('aria-hidden="true"'));
  assert.ok(markup.includes('<circle'));
});

test('the roadmap input placeholder reads at 4.5:1', () => {
  const placeholderClasses = toClasses(SUGGESTION_INPUT_CLASS).filter(name =>
    name.startsWith('placeholder:'),
  );
  assert.deepEqual(placeholderClasses, ['placeholder:text-persona-muted']);
});
