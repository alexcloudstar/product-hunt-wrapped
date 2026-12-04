import { ArrowRight } from 'lucide-react';

type TLabelWithArrowProps = {
  label: string;
};

const ARROW_SIZE = 16;

const LabelWithArrow = ({ label }: TLabelWithArrowProps) => (
  <>
    {label}
    <ArrowRight size={ARROW_SIZE} aria-hidden='true' />
  </>
);

export default LabelWithArrow;
