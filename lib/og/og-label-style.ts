export const SECONDARY_TEXT_OPACITY = 0.7;

export const getOgLabelStyle = (isOnPersonaFill: boolean): { opacity?: number } =>
  isOnPersonaFill ? {} : { opacity: SECONDARY_TEXT_OPACITY };
