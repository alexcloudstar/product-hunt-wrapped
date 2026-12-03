import { motion } from 'framer-motion';

import { getStoryIntroText } from '@/lib/profile-load';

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
    <div className='flex flex-col items-center gap-4'>
      <div className='w-12 h-12 border-4 border-[#FF6154]/20 border-t-[#FF6154] rounded-full animate-spin' />
      <p className='text-[10px] font-black uppercase tracking-[0.3em] text-white/40'>
        {getStoryIntroText(year)}
      </p>
    </div>
  </motion.div>
);

export default StoryIntro;
