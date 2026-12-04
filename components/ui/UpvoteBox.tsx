import { Triangle } from 'lucide-react';

import { UPVOTE_TRIANGLE_CLASS, getUpvoteBoxClass } from '@/lib/styles/ui-block-styles';

type TUpvoteBoxProps = {
  count: string;
  isActive?: boolean;
};

const UpvoteBox = ({ count, isActive = false }: TUpvoteBoxProps) => (
  <span className={getUpvoteBoxClass(isActive)}>
    <Triangle aria-hidden='true' className={UPVOTE_TRIANGLE_CLASS} />
    <span>{count}</span>
  </span>
);

export default UpvoteBox;
