import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NARRATIVES, PERSONAS, selectPersona, type PersonaInput } from './personas';
import { WRAP_YEAR } from './year';

const emptyInput: PersonaInput = {
  launches: 0,
  upvotes: 0,
  bestYearlyRank: null,
  hunted: 0,
  supported: 0,
};

const withInput = (overrides: Partial<PersonaInput>): PersonaInput => ({
  ...emptyInput,
  ...overrides,
});

test('LEGEND needs more than 3 launches, over 2000 upvotes and a yearly rank under 500', () => {
  const input = withInput({ launches: 4, upvotes: 2001, bestYearlyRank: 499 });
  assert.equal(selectPersona(input), PERSONAS.LEGEND);
});

test('LEGEND is not awarded at the boundary values', () => {
  assert.notEqual(
    selectPersona(withInput({ launches: 3, upvotes: 2001, bestYearlyRank: 499 })),
    PERSONAS.LEGEND
  );
  assert.notEqual(
    selectPersona(withInput({ launches: 4, upvotes: 2000, bestYearlyRank: 499 })),
    PERSONAS.LEGEND
  );
  assert.notEqual(
    selectPersona(withInput({ launches: 4, upvotes: 2001, bestYearlyRank: 500 })),
    PERSONAS.LEGEND
  );
});

test('GLOBAL is a yearly rank under 1000', () => {
  assert.equal(selectPersona(withInput({ bestYearlyRank: 999 })), PERSONAS.GLOBAL);
  assert.notEqual(selectPersona(withInput({ bestYearlyRank: 1000 })), PERSONAS.GLOBAL);
});

test('SERIAL is 5 or more launches', () => {
  assert.equal(selectPersona(withInput({ launches: 5 })), PERSONAS.SERIAL);
  assert.notEqual(selectPersona(withInput({ launches: 4 })), PERSONAS.SERIAL);
});

test('BLITZSCALER is more than 1000 upvotes', () => {
  assert.equal(selectPersona(withInput({ upvotes: 1001 })), PERSONAS.BLITZSCALER);
  assert.notEqual(selectPersona(withInput({ upvotes: 1000 })), PERSONAS.BLITZSCALER);
});

test('HUNTER hunted more than launches and more than 5', () => {
  assert.equal(selectPersona(withInput({ hunted: 6, launches: 1 })), PERSONAS.HUNTER);
  assert.notEqual(selectPersona(withInput({ hunted: 5, launches: 1 })), PERSONAS.HUNTER);
  assert.notEqual(selectPersona(withInput({ hunted: 6, launches: 6 })), PERSONAS.HUNTER);
});

test('PILLAR is more than 100 supported products', () => {
  assert.equal(selectPersona(withInput({ supported: 101 })), PERSONAS.PILLAR);
  assert.notEqual(selectPersona(withInput({ supported: 100 })), PERSONAS.PILLAR);
});

test('ARCHITECT is at least one launch', () => {
  assert.equal(selectPersona(withInput({ launches: 1 })), PERSONAS.ARCHITECT);
});

test('NEWBIE is all zero input and null input', () => {
  assert.equal(selectPersona(emptyInput), PERSONAS.NEWBIE);
  assert.equal(selectPersona(null), PERSONAS.NEWBIE);
});

test('a null best yearly rank never returns LEGEND or GLOBAL', () => {
  const persona = selectPersona(
    withInput({ launches: 10, upvotes: 5000, bestYearlyRank: null })
  );
  assert.notEqual(persona, PERSONAS.LEGEND);
  assert.notEqual(persona, PERSONAS.GLOBAL);
  assert.equal(persona, PERSONAS.SERIAL);
});

test('rules apply in order: LEGEND beats GLOBAL and SERIAL', () => {
  const input = withInput({ launches: 9, upvotes: 3000, bestYearlyRank: 10 });
  assert.equal(selectPersona(input), PERSONAS.LEGEND);
});

test('persona copy follows WRAP_YEAR', () => {
  assert.ok(PERSONAS.NEWBIE.desc.includes(String(WRAP_YEAR)));
  assert.ok(NARRATIVES.some(line => line.includes(String(WRAP_YEAR))));
  assert.ok(!NARRATIVES.some(line => line.includes('2025')));
});
