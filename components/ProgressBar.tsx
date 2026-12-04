import { motion } from 'framer-motion';

import { STORY_PROGRESS_BAND_CLASS } from '@/lib/story-styles';

type TProgressBarProps = {
  current: number;
  total: number;
};

const ProgressBar = ({ current, total }: TProgressBarProps) => (
  <div aria-hidden='true' className={STORY_PROGRESS_BAND_CLASS}>
    {Array.from({ length: total + 1 }).map((_, i) => (
      <div
        key={i}
        className='h-1 flex-1 bg-current/20 rounded-full overflow-hidden'
      >
        {i <= current && (
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            className='h-full bg-current'
          />
        )}
      </div>
    ))}
  </div>
);

export default ProgressBar;
