import { motion } from 'framer-motion';

import { getStoryIntroText } from '@/lib/profile-load';
import { PAGE_MUTED_TEXT_CLASS } from '@/lib/story-styles';
import { cn } from '@/lib/utils';

type TStoryIntroProps = {
  year: number;
};

const StoryIntro = ({ year }: TStoryIntroProps) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    role='status'
    className='h-dvh flex items-center justify-center'
  >
    <div className='flex flex-col items-center gap-5'>
      <div className='w-12 h-12 border-4 border-persona/20 border-t-persona rounded-full animate-spin' />
      <p className={cn('text-caption font-black uppercase tracking-eyebrow', PAGE_MUTED_TEXT_CLASS)}>
        {getStoryIntroText(year)}
      </p>
    </div>
  </motion.div>
);

export default StoryIntro;
