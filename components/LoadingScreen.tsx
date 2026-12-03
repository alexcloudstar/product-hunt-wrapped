import { motion } from 'framer-motion';

import { PUBLIC_SCREEN_CLASS, SECONDARY_TEXT_CLASS } from '@/lib/public-screen-styles';
import { cn } from '@/lib/utils';

type TLoadingScreenProps = {
  text: string;
};

const LoadingScreen = ({ text }: TLoadingScreenProps) => (
  <div
    role='status'
    className={cn(PUBLIC_SCREEN_CLASS, 'h-dvh flex flex-col items-center justify-center p-8')}
  >
    <div
      aria-hidden='true'
      className='mb-8 size-16 animate-spin rounded-full border-4 border-persona border-t-transparent'
    />
    <motion.div
      key={text}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn('text-center text-xl font-extrabold', SECONDARY_TEXT_CLASS)}
    >
      {text}
    </motion.div>
  </div>
);

export default LoadingScreen;
