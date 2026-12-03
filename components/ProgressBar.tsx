import { motion } from 'framer-motion';

type TProgressBarProps = {
  current: number;
  total: number;
};

const ProgressBar = ({ current, total }: TProgressBarProps) => (
  <div
    aria-hidden='true'
    className='absolute top-6 left-6 right-6 flex gap-1.5 z-50'
  >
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
