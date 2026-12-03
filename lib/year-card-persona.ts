import { BRAND_SCOPE_PROPS, getPersonaDataProps } from './persona-theme';
import type { Persona, PersonaKey } from './personas';

type YearPersonaInput = {
  persona: Persona | null;
  isTeased: boolean;
};

type SelectableYear = YearPersonaInput & { summary: { year: number } };

type YearCardScopeProps = { 'data-persona'?: PersonaKey | typeof BRAND_SCOPE_PROPS['data-persona'] };

export const getYearCardPersona = ({ persona, isTeased }: YearPersonaInput): PersonaKey | null =>
  isTeased || persona === null ? null : persona.key;

export const getYearCardScopeProps = (model: YearPersonaInput): YearCardScopeProps => {
  const personaKey = getYearCardPersona(model);
  return personaKey === null ? BRAND_SCOPE_PROPS : getPersonaDataProps(personaKey);
};

export const getSelectedYearPersona = (
  models: SelectableYear[],
  selectedYear: number,
): PersonaKey | null => {
  const selectedModel = models.find((model) => model.summary.year === selectedYear) ?? models[0];
  return selectedModel === undefined ? null : getYearCardPersona(selectedModel);
};
