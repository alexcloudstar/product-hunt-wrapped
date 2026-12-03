import type { PersonaKey } from '@/lib/personas';
import { PERSONA_THEMES } from '@/lib/persona-theme';
import {
  PERSONA_ICON_SIZE_CLASS,
  getPersonaIconTileClass,
  type PersonaIconSize,
} from '@/lib/ui-block-styles';

import { PERSONA_ICONS } from './persona-icons';

type TPersonaIconProps = {
  persona: PersonaKey;
  size: PersonaIconSize;
};

const PersonaIcon = ({ persona, size }: TPersonaIconProps) => {
  const Icon = PERSONA_ICONS[PERSONA_THEMES[persona].icon];

  return (
    <span aria-hidden='true' className={getPersonaIconTileClass(size)}>
      <Icon className={PERSONA_ICON_SIZE_CLASS[size]} />
    </span>
  );
};

export default PersonaIcon;
