import { SKELETON_BLOCK_CLASS } from '@/lib/styles/loading-skeleton';
import { cn } from '@/lib/utils';

type TSkeletonBlockProps = {
  className: string;
};

const SkeletonBlock = ({ className }: TSkeletonBlockProps) => (
  <div aria-hidden='true' className={cn(SKELETON_BLOCK_CLASS, className)} />
);

export default SkeletonBlock;
