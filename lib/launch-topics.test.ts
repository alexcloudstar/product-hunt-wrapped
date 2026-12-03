import { test } from 'node:test';
import assert from 'node:assert/strict';

import { getNicheCopy, getTopTopic, LAUNCH_TOPIC_LIMIT } from './launch-topics';
import { WRAP_QUERY } from './ph-query';
import type { Launch } from './year-stats';

const makeLaunch = (id: string, topicNames?: string[]): Launch => ({
  id,
  name: `Launch ${id}`,
  tagline: 'A product',
  slug: id,
  url: `https://example.com/${id}`,
  featuredAt: '2025-06-15T12:00:00Z',
  scheduledAt: null,
  createdAt: '2025-06-01T12:00:00Z',
  votesCount: 10,
  commentsCount: 2,
  dailyRank: null,
  weeklyRank: null,
  monthlyRank: null,
  yearlyRank: null,
  ...(topicNames && { topics: { nodes: topicNames.map((name) => ({ name })) } }),
});

test('getTopTopic is null without topics', () => {
  assert.equal(getTopTopic([]), null);
  assert.equal(getTopTopic([makeLaunch('a'), makeLaunch('b', [])]), null);
});

test('getTopTopic picks the topic shared by the most launches', () => {
  const launches = [
    makeLaunch('a', ['Productivity', 'Artificial Intelligence']),
    makeLaunch('b', ['Artificial Intelligence', 'Developer Tools']),
    makeLaunch('c', ['Design Tools']),
  ];
  assert.deepEqual(getTopTopic(launches), {
    name: 'Artificial Intelligence',
    launchCount: 2,
    totalLaunches: 3,
  });
});

test('getTopTopic counts a topic once per launch', () => {
  const launches = [
    makeLaunch('a', ['SaaS', 'SaaS', 'SaaS']),
    makeLaunch('b', ['Marketing']),
    makeLaunch('c', ['Marketing']),
  ];
  assert.equal(getTopTopic(launches)?.name, 'Marketing');
});

test('getTopTopic breaks ties by the earliest launch in story order', () => {
  const launches = [makeLaunch('a', ['Fintech']), makeLaunch('b', ['Productivity'])];
  assert.equal(getTopTopic(launches)?.name, 'Fintech');
});

test('getTopTopic ignores blank topic names', () => {
  assert.equal(getTopTopic([makeLaunch('a', ['', '  '])]), null);
});

test('getNicheCopy names the topic and how many launches carried it', () => {
  assert.deepEqual(
    getNicheCopy({ name: 'Artificial Intelligence', launchCount: 2, totalLaunches: 3 }, 2025),
    { lead: 'You build in', topic: 'Artificial Intelligence', sub: '2 of your 3 launches in 2025' },
  );
  assert.deepEqual(getNicheCopy({ name: 'SaaS', launchCount: 1, totalLaunches: 1 }, 2025), {
    lead: 'You build in',
    topic: 'SaaS',
    sub: 'Your 2025 launch',
  });
});

test('the wrap query asks for a few topics on launches only', () => {
  assert.ok(WRAP_QUERY.includes(`topics(first: ${LAUNCH_TOPIC_LIMIT})`));
  assert.equal(WRAP_QUERY.split('topics(').length, 2);
  const votedPosts = WRAP_QUERY.slice(WRAP_QUERY.indexOf('votedPosts'), WRAP_QUERY.indexOf('submittedPosts'));
  assert.ok(!votedPosts.includes('topics'));
});
