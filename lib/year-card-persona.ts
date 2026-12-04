import { BRAND_SCOPE_PROPS, getPersonaDataProps } from '@/lib/styles/persona-theme';

import type { TPersona, TPersonaKey } from './personas';

type TYearPersonaInput = {
  persona: TPersona | null;
  isTeased: boolean;
};

type TSelectableYear = TYearPersonaInput & { summary: { year: number } };

type TYearCardScopeProps = {
  'data-persona'?: TPersonaKey | (typeof BRAND_SCOPE_PROPS)['data-persona'];
};

export const getYearCardPersona = ({ persona, isTeased }: TYearPersonaInput): TPersonaKey | null =>
  isTeased || persona === null ? null : persona.key;

export const getYearCardScopeProps = (model: TYearPersonaInput): TYearCardScopeProps => {
  const personaKey = getYearCardPersona(model);
  return personaKey === null ? BRAND_SCOPE_PROPS : getPersonaDataProps(personaKey);
};

export const getSelectedYearPersona = (
  models: TSelectableYear[],
  selectedYear: number,
): TPersonaKey | null => {
  const selectedModel = models.find(model => model.summary.year === selectedYear) ?? models[0];
  return selectedModel === undefined ? null : getYearCardPersona(selectedModel);
};
