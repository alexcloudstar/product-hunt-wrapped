import { motion } from 'framer-motion';

import { FADE_HIDDEN, FADE_SHOWN } from '@/lib/motion/motion-config';
import { PUBLIC_SCREEN_CLASS } from '@/lib/styles/public-screen-styles';
import { cn } from '@/lib/utils';

type TLoadingScreenProps = {
  text: string;
};

const LOADING_SCREEN_CLASS = cn(
  PUBLIC_SCREEN_CLASS,
  'h-dvh flex flex-col items-center justify-center p-8',
);
const LOADING_SPINNER_CLASS =
  'mb-8 size-16 animate-spin rounded-full border-4 border-persona border-t-transparent';
const LOADING_TEXT_CLASS = 'text-center text-xl font-extrabold text-persona-muted';

const LoadingScreen = ({ text }: TLoadingScreenProps) => (
  <div role='status' className={LOADING_SCREEN_CLASS}>
    <div aria-hidden='true' className={LOADING_SPINNER_CLASS} />
    <motion.div
      key={text}
      initial={FADE_HIDDEN}
      animate={FADE_SHOWN}
      className={LOADING_TEXT_CLASS}
    >
      {text}
    </motion.div>
  </div>
);

export default LoadingScreen;
