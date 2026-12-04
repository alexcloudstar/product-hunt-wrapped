import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

import { ERROR_COLOR_CLASS } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

type TSubmitErrorToastProps = {
  message: string | null;
};

const TOAST_OFFSET_PX = 50;
const TOAST_ICON_SIZE = 18;
const TOAST_HIDDEN = { y: TOAST_OFFSET_PX, opacity: 0 };
const TOAST_SHOWN = { y: 0, opacity: 1 };
const TOAST_CLASS =
  'fixed bottom-32 left-1/2 -translate-x-1/2 z-100 bg-white ring-1 ring-red-200 shadow-lg px-6 py-3 rounded-2xl flex items-center gap-3 text-sm font-bold';

const SubmitErrorToast = ({ message }: TSubmitErrorToastProps) => (
  <AnimatePresence>
    {message && (
      <motion.div
        role='alert'
        initial={TOAST_HIDDEN}
        animate={TOAST_SHOWN}
        exit={TOAST_HIDDEN}
        className={cn(TOAST_CLASS, ERROR_COLOR_CLASS)}
      >
        <AlertCircle size={TOAST_ICON_SIZE} />
        {message}
      </motion.div>
    )}
  </AnimatePresence>
);

export default SubmitErrorToast;
