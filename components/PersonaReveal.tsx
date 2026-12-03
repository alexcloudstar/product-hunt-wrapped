import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';

import { PERSONA_TITLE_CLASS } from '@/lib/final-card-styles';
import { cn } from '@/lib/utils';

type TPersonaRevealProps = {
  persona: {
    name: string;
    desc: string;
  };
  rarityLine: string | null;
};

const PersonaReveal = ({ persona, rarityLine }: TPersonaRevealProps) => (
  <div className='text-center'>
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className='w-24 h-24 bg-gradient-to-br from-ph to-orange-400 rounded-3xl mx-auto mb-12 rotate-12 flex items-center justify-center shadow-[0_20px_50px_rgba(255,97,84,0.3)]'
    >
      <Trophy className='text-white' size={40} />
    </motion.div>
    <h2 className={cn(PERSONA_TITLE_CLASS, 'mb-5')}>{persona.name}</h2>
    <p className='px-4 text-white/50 leading-relaxed font-medium'>{persona.desc}</p>
    {rarityLine && (
      <p className='mt-6 px-4 text-ph font-black uppercase text-xs tracking-widest'>
        {rarityLine}
      </p>
    )}
  </div>
);

export default PersonaReveal;
