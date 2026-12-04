import { motion } from 'framer-motion';

import { FILL_EMPTY, FILL_FULL } from '@/lib/motion/motion-config';
import { STORY_PROGRESS_BAND_CLASS } from '@/lib/styles/story-styles';

type TProgressBarProps = {
  current: number;
  total: number;
};

const SEGMENT_TRACK_CLASS = 'h-1 flex-1 bg-current/20 rounded-full overflow-hidden';
const SEGMENT_FILL_CLASS = 'h-full bg-current';

const ProgressBar = ({ current, total }: TProgressBarProps) => (
  <div aria-hidden='true' className={STORY_PROGRESS_BAND_CLASS}>
    {Array.from({ length: total + 1 }).map((_, i) => (
      <div key={i} className={SEGMENT_TRACK_CLASS}>
        {i <= current && (
          <motion.div initial={FILL_EMPTY} animate={FILL_FULL} className={SEGMENT_FILL_CLASS} />
        )}
      </div>
    ))}
  </div>
);

export default ProgressBar;
