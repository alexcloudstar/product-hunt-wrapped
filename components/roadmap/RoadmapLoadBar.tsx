'use client';

import { motion, useReducedMotion } from 'framer-motion';

import { getLoadBarAnimation, LOAD_BAR_START } from '@/lib/motion/roadmap-motion';
import { LOAD_BAR_FILL_CLASS, LOAD_BAR_TRACK_CLASS } from '@/lib/styles/roadmap-styles';

const RoadmapLoadBar = () => {
  const { animate, transition } = getLoadBarAnimation(useReducedMotion() ?? false);

  return (
    <div className={LOAD_BAR_TRACK_CLASS}>
      <motion.div
        initial={LOAD_BAR_START}
        animate={animate}
        transition={transition}
        className={LOAD_BAR_FILL_CLASS}
      />
    </div>
  );
};

export default RoadmapLoadBar;
