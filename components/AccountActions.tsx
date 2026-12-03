import { useState } from 'react';

import { removeMyStats } from '@/app/actions/removeMyStats';
import { STATS_MESSAGES, getResultErrorMessage } from '@/lib/auth-messages';
import { cn } from '@/lib/utils';

const LOGOUT_PATH = '/api/auth/logout';
const SIGN_OUT_LABEL = 'Sign out';
const SIGN_IN_LINK_LABEL = 'Sign in';
const FOOTER_BUTTON_CLASS =
  'min-h-11 inline-flex items-center px-2 text-xs font-bold text-white/40 underline underline-offset-4 decoration-white/20 hover:text-white/70 transition-colors';

type RemoveFailure = 'failed' | 'rate_limited' | 'unauthenticated';

const getRemoveFailureMessage = (failure: RemoveFailure): string => {
  if (failure === 'unauthenticated') {
    return STATS_MESSAGES.signInAgain;
  }
  if (failure === 'rate_limited') {
    return getResultErrorMessage('rate_limited');
  }
  return STATS_MESSAGES.failed;
};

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
  const needsSignIn = removeFailure === 'unauthenticated';

  const handleRemoveStats = async () => {
    setIsRemovingStats(true);
    setRemoveFailure(null);
    try {
      const result = await removeMyStats();
      if (result.ok) {
        setHasRemovedStats(true);
        onRemoved?.();
      } else {
        setRemoveFailure(result.error === 'ph_error' ? 'failed' : result.error);
      }
    } catch (err) {
      console.error('Remove stats failed', err);
      setRemoveFailure('failed');
    } finally {
      setIsRemovingStats(false);
    }
  };

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div className='flex items-center gap-2'>
        <form action={LOGOUT_PATH} method='post'>
          <button type='submit' className={FOOTER_BUTTON_CLASS}>
            {SIGN_OUT_LABEL}
          </button>
        </form>
        {canRemoveStats && (
          <button
            type='button'
            onClick={handleRemoveStats}
            disabled={isRemovingStats || isStatsRemoved || needsSignIn}
            className={cn(
              FOOTER_BUTTON_CLASS,
              'disabled:cursor-not-allowed disabled:opacity-60'
            )}
          >
            {isStatsRemoved ? STATS_MESSAGES.removed : STATS_MESSAGES.remove}
          </button>
        )}
      </div>
      {removeFailure && (
        <div role='alert' className='mt-3 text-xs font-bold text-red-500'>
          {getRemoveFailureMessage(removeFailure)}
          {needsSignIn && (
            <>
              {' '}
              <a
                href={loginPath}
                className='min-h-11 inline-flex items-center px-2 underline underline-offset-4'
              >
                {SIGN_IN_LINK_LABEL}
              </a>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default AccountActions;
