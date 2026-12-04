'use client';

import { motion, useReducedMotion } from 'framer-motion';

import PersonaIcon from '@/components/ui/PersonaIcon';
import type { TPersona } from '@/lib/personas';
import {
  REVEAL_FLOOD_SHOWN,
  getRevealFloodStart,
  getRevealTransition,
  toSeconds,
} from '@/lib/motion/reveal-motion';
import { PERSONA_NAME_CLASS, RARITY_CHIP_CLASS } from '@/lib/styles/story-styles';
import { cn } from '@/lib/utils';

type TPersonaRevealProps = {
  persona: Pick<TPersona, 'key' | 'name' | 'desc'>;
  rarityLine: string | null;
};

const CONTENT_DELAY_RATIO = 0.5;
const CONTENT_HIDDEN = { opacity: 0 };
const CONTENT_SHOWN = { opacity: 1 };

const PersonaReveal = ({ persona, rarityLine }: TPersonaRevealProps) => {
  const revealTransition = getRevealTransition(useReducedMotion() ?? false);
  const durationSeconds = toSeconds(revealTransition.durationMs);

  return (
    <div className='text-center'>
      <motion.div
        initial={getRevealFloodStart(revealTransition.kind)}
        animate={REVEAL_FLOOD_SHOWN}
        transition={{ duration: durationSeconds }}
        className='mb-10 flex justify-center'
      >
        <PersonaIcon persona={persona.key} size='lg' />
      </motion.div>
      <motion.div
        initial={CONTENT_HIDDEN}
        animate={CONTENT_SHOWN}
        transition={{
          delay: durationSeconds * CONTENT_DELAY_RATIO,
          duration: durationSeconds,
        }}
      >
        <h2 className={cn(PERSONA_NAME_CLASS, 'mb-4')}>{persona.name}</h2>
        <p className='px-4 font-medium leading-relaxed'>{persona.desc}</p>
        {rarityLine && (
          <p className='mt-6 px-4'>
            <span className={RARITY_CHIP_CLASS}>{rarityLine}</span>
          </p>
        )}
      </motion.div>
    </div>
  );
};

export default PersonaReveal;
