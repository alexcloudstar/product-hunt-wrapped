import { REVEAL_MESSAGES, type TRevealFailure } from '@/lib/copy/feedback-messages';
import { TEXT_LINK_CLASS } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

type TRevealStatusProps = {
  failure: TRevealFailure | null;
  loginPath: string;
  onRetry: () => void;
  className?: string;
};

const RevealStatus = ({ failure, loginPath, onRetry, className }: TRevealStatusProps) => (
  <div
    role='status'
    className={cn(
      'text-center text-label font-bold text-persona-muted',
      failure === null && 'sr-only',
      className,
    )}
  >
    {failure && (
      <>
        {failure.message}{' '}
        {failure.needsSignIn ? (
          <a href={loginPath} className={TEXT_LINK_CLASS}>
            {REVEAL_MESSAGES.signIn}
          </a>
        ) : (
          <button type='button' onClick={onRetry} className={TEXT_LINK_CLASS}>
            {REVEAL_MESSAGES.retry}
          </button>
        )}
      </>
    )}
  </div>
);

export default RevealStatus;
