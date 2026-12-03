import { useState } from 'react';

import { removeMyStats } from '@/app/actions/removeMyStats';
import {
  STATS_MESSAGES,
  getRemoveStatsErrorMessage,
  type RemoveStatsError,
} from '@/lib/auth-messages';
import { ERROR_TEXT_CLASS } from '@/lib/profile-styles';
import { TEXT_LINK_CLASS } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';

const LOGOUT_PATH = '/api/auth/logout';
const SIGN_OUT_LABEL = 'Sign out';
const SIGN_IN_LINK_LABEL = 'Sign in';
const REMOVE_STATS_LOG_MESSAGE = 'Remove stats failed';

type RemoveFailure = { message: string; needsSignIn: boolean };

const THROWN_REMOVE_FAILURE: RemoveFailure = {
  message: STATS_MESSAGES.failed,
  needsSignIn: false,
};

const toRemoveFailure = (error: RemoveStatsError): RemoveFailure => ({
  message: getRemoveStatsErrorMessage(error),
  needsSignIn: error === 'unauthenticated',
});

type TAccountActionsProps = {
  loginPath: string;
  isRemoved?: boolean;
  onRemoved?: () => void;
  canRemoveStats?: boolean;
  className?: string;
};

const AccountActions = ({
  loginPath,
  isRemoved = false,
  onRemoved,
  canRemoveStats = true,
  className,
}: TAccountActionsProps) => {
  const [isRemovingStats, setIsRemovingStats] = useState(false);
  const [hasRemovedStats, setHasRemovedStats] = useState(false);
  const [removeFailure, setRemoveFailure] = useState<RemoveFailure | null>(
    null
  );
  const isStatsRemoved = isRemoved || hasRemovedStats;
  const needsSignIn = removeFailure?.needsSignIn ?? false;

  const handleRemoveStats = async () => {
    setIsRemovingStats(true);
    setRemoveFailure(null);
    try {
      const result = await removeMyStats();
      if (result.ok) {
        setHasRemovedStats(true);
        onRemoved?.();
      } else {
        setRemoveFailure(toRemoveFailure(result.error));
      }
    } catch (err) {
      console.error(REMOVE_STATS_LOG_MESSAGE, err);
      setRemoveFailure(THROWN_REMOVE_FAILURE);
    } finally {
      setIsRemovingStats(false);
    }
  };

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div className='flex flex-wrap items-center justify-center gap-x-4 gap-y-2'>
        <form action={LOGOUT_PATH} method='post' className='flex'>
          <button type='submit' className={TEXT_LINK_CLASS}>
            {SIGN_OUT_LABEL}
          </button>
        </form>
        {canRemoveStats && (
          <button
            type='button'
            onClick={handleRemoveStats}
            disabled={isRemovingStats || isStatsRemoved || needsSignIn}
            className={cn(
              TEXT_LINK_CLASS,
              'disabled:cursor-not-allowed disabled:opacity-60'
            )}
          >
            {isStatsRemoved ? STATS_MESSAGES.removed : STATS_MESSAGES.remove}
          </button>
        )}
      </div>
      <div
        role='status'
        className={cn(
          'mt-3',
          ERROR_TEXT_CLASS,
          removeFailure === null && 'sr-only'
        )}
      >
        {removeFailure && (
          <>
            {removeFailure.message}
            {needsSignIn && (
              <>
                {' '}
                <a
                  href={loginPath}
                  className='inline-flex items-center py-1 underline underline-offset-4'
                >
                  {SIGN_IN_LINK_LABEL}
                </a>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AccountActions;
