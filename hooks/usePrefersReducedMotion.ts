import { useSyncExternalStore } from 'react';

import { createMediaQueryStore } from '@/lib/external-store';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const reducedMotionStore = createMediaQueryStore(REDUCED_MOTION_QUERY);

export const usePrefersReducedMotion = (): boolean =>
  useSyncExternalStore(
    reducedMotionStore.subscribe,
    reducedMotionStore.getSnapshot,
    reducedMotionStore.getServerSnapshot,
  );
