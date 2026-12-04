'use client';

import { MotionConfig } from 'framer-motion';
import type { ReactNode } from 'react';

import { REDUCED_MOTION_PREFERENCE } from '@/lib/motion/motion-config';

type TMotionProviderProps = {
  children: ReactNode;
};

const MotionProvider = ({ children }: TMotionProviderProps) => (
  <MotionConfig reducedMotion={REDUCED_MOTION_PREFERENCE}>{children}</MotionConfig>
);

export default MotionProvider;
