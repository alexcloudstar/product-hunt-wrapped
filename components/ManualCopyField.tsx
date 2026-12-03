import type { FocusEvent, SyntheticEvent } from 'react';

import { cn } from '@/lib/utils';

type TManualCopyFieldProps = {
  label: string;
  text: string;
  className?: string;
};

const FIELD_ROWS = 3;

const selectAll = (event: FocusEvent<HTMLTextAreaElement>) => event.currentTarget.select();

const keepTapInField = (event: SyntheticEvent) => event.stopPropagation();

const ManualCopyField = ({ label, text, className }: TManualCopyFieldProps) => (
  <label className={cn('flex w-full flex-col gap-1 text-[11px] font-bold text-white/60', className)}>
    {label}
    <textarea
      readOnly
      value={text}
      rows={FIELD_ROWS}
      onFocus={selectAll}
      onClick={keepTapInField}
      onPointerUp={keepTapInField}
      className='w-full resize-none select-text rounded-xl bg-white/10 p-3 text-xs font-bold text-white'
    />
  </label>
);

export default ManualCopyField;
