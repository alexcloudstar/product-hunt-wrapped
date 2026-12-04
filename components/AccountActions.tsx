import { useState } from 'react';

import { removeMyStats } from '@/app/actions/removeMyStats';
import { restoreMyStats } from '@/app/actions/restoreMyStats';
import {
  STATS_MESSAGES,
  getRemoveStatsErrorMessage,
  getRestoreStatsErrorMessage,
  type TRemoveStatsError,
  type TRestoreStatsError,
} from '@/lib/copy/auth-messages';
import { ERROR_TEXT_CLASS } from '@/lib/styles/profile-styles';
import { TEXT_LINK_CLASS } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

const LOGOUT_PATH = '/api/auth/logout';
const SIGN_OUT_LABEL = 'Sign out';
const SIGN_IN_LINK_LABEL = 'Sign in';
const REMOVE_STATS_LOG_MESSAGE = 'Remove stats failed';
const RESTORE_STATS_LOG_MESSAGE = 'Restore stats failed';
const STATS_BUTTON_CLASS = cn(TEXT_LINK_CLASS, 'disabled:cursor-not-allowed disabled:opacity-60');

type TStatsFailure = { message: string; needsSignIn: boolean };

const THROWN_REMOVE_FAILURE: TStatsFailure = {
  message: STATS_MESSAGES.failed,
  needsSignIn: false,
};

const THROWN_RESTORE_FAILURE: TStatsFailure = {
  message: STATS_MESSAGES.restoreFailed,
  needsSignIn: false,
};

const toRemoveFailure = (error: TRemoveStatsError): TStatsFailure => ({
  message: getRemoveStatsErrorMessage(error),
  needsSignIn: error === 'unauthenticated',
});

const toRestoreFailure = (error: TRestoreStatsError): TStatsFailure => ({
  message: getRestoreStatsErrorMessage(error),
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
  const [isUpdatingStats, setIsUpdatingStats] = useState(false);
  const [hasRemovedStats, setHasRemovedStats] = useState(false);
  const [statsFailure, setStatsFailure] = useState<TStatsFailure | null>(null);
  const isStatsRemoved = isRemoved || hasRemovedStats;
  const needsSignIn = statsFailure?.needsSignIn ?? false;

  const handleRemoveStats = async () => {
    setIsUpdatingStats(true);
    setStatsFailure(null);
    try {
      const result = await removeMyStats();
      if (result.ok) {
        setHasRemovedStats(true);
        onRemoved?.();
      } else {
        setStatsFailure(toRemoveFailure(result.error));
      }
    } catch (error) {
      console.error(REMOVE_STATS_LOG_MESSAGE, error);
      setStatsFailure(THROWN_REMOVE_FAILURE);
    } finally {
      setIsUpdatingStats(false);
    }
  };

  const handleRestoreStats = async () => {
    setIsUpdatingStats(true);
    setStatsFailure(null);
    try {
      const result = await restoreMyStats();
      if (result.ok) {
        window.location.reload();
        return;
      }
      setStatsFailure(toRestoreFailure(result.error));
    } catch (error) {
      console.error(RESTORE_STATS_LOG_MESSAGE, error);
      setStatsFailure(THROWN_RESTORE_FAILURE);
    }
    setIsUpdatingStats(false);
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
            disabled={isUpdatingStats || isStatsRemoved || needsSignIn}
            className={STATS_BUTTON_CLASS}
          >
            {isStatsRemoved ? STATS_MESSAGES.removed : STATS_MESSAGES.remove}
          </button>
        )}
        {canRemoveStats && isStatsRemoved && (
          <button
            type='button'
            onClick={handleRestoreStats}
            disabled={isUpdatingStats || needsSignIn}
            className={STATS_BUTTON_CLASS}
          >
            {STATS_MESSAGES.restore}
          </button>
        )}
      </div>
      <div
        role='status'
        className={cn('mt-3', ERROR_TEXT_CLASS, statsFailure === null && 'sr-only')}
      >
        {statsFailure && (
          <>
            {statsFailure.message}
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
