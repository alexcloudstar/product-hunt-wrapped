import type { Persona } from './personas';

const SINGLE_YEAR_COUNT = 1;

export function getShareText(username: string, persona: Persona, year: number): string {
  return `@${username} is ${persona.name} on Product Hunt Wrapped ${year}`;
}

export function getPublicPageTitle(username: string): string {
  return `@${username}'s Product Hunt Wrapped`;
}

export function getPublicPageDescription(persona: Persona, year: number): string {
  return `${persona.name} on Product Hunt Wrapped ${year}`;
}

export function getWrappedYearsLabel(yearCount: number): string {
  const unit = yearCount === SINGLE_YEAR_COUNT ? 'year' : 'years';
  return `Wrapped ${yearCount} ${unit}`;
}
