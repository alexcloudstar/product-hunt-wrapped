import type { TPersonaKey } from '@/lib/personas';
import { PERSONA_THEMES } from '@/lib/styles/persona-theme';
import {
  PERSONA_ICON_SIZE_CLASS,
  getPersonaIconTileClass,
  type TPersonaIconSize,
} from '@/lib/styles/ui-block-styles';

import { PERSONA_ICONS } from './persona-icons';

type TPersonaIconProps = {
  persona: TPersonaKey;
  size: TPersonaIconSize;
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
