import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import RoadmapIdeaRow from '../components/roadmap/RoadmapIdeaRow';
import RoadmapLoadBar from '../components/roadmap/RoadmapLoadBar';
import type { TRoadmapSuggestion } from './roadmap';

const DISABLED_ATTRIBUTE = 'disabled=""';

const IDEA: TRoadmapSuggestion = {
  id: 'idea-1',
  title: 'Dark mode',
  code: 'DARK-001',
  status: 'planned',
  voteCount: 7,
};

const renderRow = (overrides: { hasVoted?: boolean; isVotePending?: boolean } = {}) =>
  renderToStaticMarkup(
    createElement(RoadmapIdeaRow, {
      idea: IDEA,
      index: 0,
      hasVoted: false,
      isVotePending: false,
      notice: null,
      onVote: () => undefined,
      ...overrides,
    }),
  );

describe('RoadmapIdeaRow', () => {
  it('renders a list item with the padded index, title and code', () => {
    const markup = renderRow();
    assert.ok(markup.startsWith('<li'));
    assert.ok(markup.includes('>01</span>'));
    assert.ok(markup.includes('>Dark mode</h2>'));
    assert.ok(markup.includes('>DARK-001</span>'));
  });

  it('names the idea on the vote button and leaves it enabled before voting', () => {
    const markup = renderRow();
    assert.ok(markup.includes('aria-label="Upvote Dark mode"'));
    assert.ok(markup.includes('aria-pressed="false"'));
    assert.ok(!markup.includes(DISABLED_ATTRIBUTE));
  });

  it('disables the vote button once voted', () => {
    const markup = renderRow({ hasVoted: true });
    assert.ok(markup.includes('aria-pressed="true"'));
    assert.ok(markup.includes(DISABLED_ATTRIBUTE));
  });

  it('marks a pending vote as busy', () => {
    const markup = renderRow({ isVotePending: true });
    assert.ok(markup.includes('aria-busy="true"'));
    assert.ok(markup.includes(DISABLED_ATTRIBUTE));
  });
});

describe('RoadmapLoadBar', () => {
  it('renders the bar on its track', () => {
    const markup = renderToStaticMarkup(createElement(RoadmapLoadBar));
    assert.ok(markup.startsWith('<div'));
    assert.ok(markup.includes('w-1/4'));
  });
});
