import { WRAPPED_MARK_CLASS, WRAPPED_MARK_SQUARE_CLASS } from '@/lib/styles/ui-block-styles';

type TWrappedMarkProps = {
  year: number;
};

const WrappedMark = ({ year }: TWrappedMarkProps) => (
  <span className={WRAPPED_MARK_CLASS}>
    <span aria-hidden='true' className={WRAPPED_MARK_SQUARE_CLASS}>
      W
    </span>
    Wrapped {year}
  </span>
);

export default WrappedMark;
