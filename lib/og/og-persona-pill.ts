export const PERSONA_PILL_LONG_NAME_LENGTH = 20;

export const getPersonaPillFontSize = (
  name: string,
  regularFontSize: number,
  longNameFontSize: number,
): number => (name.length > PERSONA_PILL_LONG_NAME_LENGTH ? longNameFontSize : regularFontSize);
