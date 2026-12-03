import type { Persona, PersonaKey } from './personas';

type YearPersonaInput = {
  persona: Persona | null;
  isTeased: boolean;
};

type SelectableYear = YearPersonaInput & { summary: { year: number } };

export const getYearCardPersona = ({ persona, isTeased }: YearPersonaInput): PersonaKey | null =>
  isTeased || persona === null ? null : persona.key;

export const getSelectedYearPersona = (
  models: SelectableYear[],
  selectedYear: number,
): PersonaKey | null => {
  const selectedModel = models.find((model) => model.summary.year === selectedYear) ?? models[0];
  return selectedModel === undefined ? null : getYearCardPersona(selectedModel);
};
