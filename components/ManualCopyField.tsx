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
  <label
    className={cn('flex w-full flex-col gap-1 text-label font-bold text-persona-muted', className)}
  >
    {label}
    <textarea
      readOnly
      value={text}
      rows={FIELD_ROWS}
      onFocus={selectAll}
      onClick={keepTapInField}
      onPointerUp={keepTapInField}
      className='w-full resize-none select-text rounded-xl bg-white p-3 text-xs font-bold text-persona-ink ring-1 ring-persona-ink/10'
    />
  </label>
);

export default ManualCopyField;
