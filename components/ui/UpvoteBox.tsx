import { UPVOTE_TRIANGLE_CLASS, getUpvoteBoxClass } from '@/lib/ui-block-styles';

type TUpvoteBoxProps = {
  count: string;
  isActive?: boolean;
};

const UpvoteBox = ({ count, isActive = false }: TUpvoteBoxProps) => (
  <span className={getUpvoteBoxClass(isActive)}>
    <svg aria-hidden='true' viewBox='0 0 12 8' className={UPVOTE_TRIANGLE_CLASS}>
      <polygon points='6,0 12,8 0,8' />
    </svg>
    <span>{count}</span>
  </span>
);

export default UpvoteBox;
