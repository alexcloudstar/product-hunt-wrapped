'use client';

import { useRouter } from 'next/navigation';
import { useId, useState, type ChangeEvent, type FormEvent } from 'react';

import { getFriendCompareTarget, type TFriendCompareTarget } from '@/lib/compare';
import { ERROR_TEXT_CLASS } from '@/lib/styles/profile-styles';
import { MAIN_ACTION_WIDTH_CLASS } from '@/lib/styles/profile-ui';
import { FOCUS_RING_CLASS, getButtonClass } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

type TCompareWithFriendProps = {
  username: string;
  className?: string;
};

type TRejectedStatus = Exclude<TFriendCompareTarget['status'], 'ready'>;

const OPEN_LABEL = 'Compare with a friend';
const INPUT_LABEL = "Friend's Product Hunt username";
const INPUT_PLACEHOLDER = '@friend';
const SUBMIT_LABEL = 'Go';
const ERROR_MESSAGES: Record<TRejectedStatus, string> = {
  invalid: 'Enter a valid Product Hunt username.',
  self: 'Pick someone other than yourself.',
};
const INPUT_CLASS = cn(
  'h-10 min-w-0 flex-1 rounded-xl border border-persona-ink/15 bg-white px-3 text-control font-bold text-persona-ink placeholder:text-persona-ink/50 lg:h-9',
  FOCUS_RING_CLASS,
);

const CompareWithFriend = ({ username, className }: TCompareWithFriendProps) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [handle, setHandle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const formId = useId();
  const inputId = useId();
  const errorId = useId();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setHandle(event.target.value);
    setError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const target = getFriendCompareTarget(username, handle);
    if (target.status !== 'ready') {
      setError(ERROR_MESSAGES[target.status]);
      return;
    }
    router.push(target.path);
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <button
        type='button'
        aria-expanded={isOpen}
        aria-controls={formId}
        onClick={() => setIsOpen(wasOpen => !wasOpen)}
        className={cn(getButtonClass('secondary'), MAIN_ACTION_WIDTH_CLASS, 'lg:self-start')}
      >
        {OPEN_LABEL}
      </button>
      {isOpen && (
        <form id={formId} onSubmit={handleSubmit} noValidate className='flex flex-col gap-1.5'>
          <label htmlFor={inputId} className='sr-only'>
            {INPUT_LABEL}
          </label>
          <div className='flex gap-2'>
            <input
              id={inputId}
              type='text'
              value={handle}
              onChange={handleChange}
              placeholder={INPUT_PLACEHOLDER}
              autoComplete='off'
              autoCapitalize='none'
              spellCheck={false}
              autoFocus
              aria-invalid={error !== null}
              aria-describedby={error === null ? undefined : errorId}
              className={INPUT_CLASS}
            />
            <button type='submit' className={getButtonClass('primary')}>
              {SUBMIT_LABEL}
            </button>
          </div>
          {error && (
            <p id={errorId} role='alert' className={ERROR_TEXT_CLASS}>
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
};

export default CompareWithFriend;
