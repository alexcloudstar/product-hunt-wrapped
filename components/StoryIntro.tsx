import { motion } from 'framer-motion';

import { FADE_HIDDEN, FADE_SHOWN } from '@/lib/motion/motion-config';
import { getStoryIntroText } from '@/lib/profile-load';

type TStoryIntroProps = {
  year: number;
};

const INTRO_SCREEN_CLASS = 'h-dvh flex items-center justify-center';
const INTRO_STACK_CLASS = 'flex flex-col items-center gap-5';
const INTRO_SPINNER_CLASS =
  'size-12 border-4 border-persona/20 border-t-persona rounded-full animate-spin';
const INTRO_TEXT_CLASS = 'text-caption font-black uppercase tracking-eyebrow text-persona-muted';

const StoryIntro = ({ year }: TStoryIntroProps) => (
  <motion.div
    initial={FADE_HIDDEN}
    animate={FADE_SHOWN}
    exit={FADE_HIDDEN}
    role='status'
    className={INTRO_SCREEN_CLASS}
  >
    <div className={INTRO_STACK_CLASS}>
      <div className={INTRO_SPINNER_CLASS} />
      <p className={INTRO_TEXT_CLASS}>{getStoryIntroText(year)}</p>
    </div>
  </motion.div>
);

export default StoryIntro;
