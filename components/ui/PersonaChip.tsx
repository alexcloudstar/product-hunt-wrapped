import type { PersonaKey } from '@/lib/personas';
import { PERSONA_THEMES, getPersonaDataProps } from '@/lib/persona-theme';
import { PERSONA_CHIP_CLASS, PERSONA_CHIP_ICON_CLASS } from '@/lib/ui-block-styles';

import { PERSONA_ICONS } from './persona-icons';

type TPersonaChipProps = {
  persona: PersonaKey;
  label: string;
};

const PersonaChip = ({ persona, label }: TPersonaChipProps) => {
  const Icon = PERSONA_ICONS[PERSONA_THEMES[persona].icon];

  return (
    <span className={PERSONA_CHIP_CLASS} {...getPersonaDataProps(persona)}>
      <Icon aria-hidden='true' className={PERSONA_CHIP_ICON_CLASS} />
      {label}
    </span>
  );
};

export default PersonaChip;
