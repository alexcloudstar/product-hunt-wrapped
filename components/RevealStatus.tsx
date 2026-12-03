import { REVEAL_MESSAGES, type RevealFailure } from '@/lib/feedback-messages';
import { PAGE_MUTED_TEXT_CLASS } from '@/lib/story-styles';
import { TEXT_LINK_CLASS } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';

type TRevealStatusProps = {
  failure: RevealFailure | null;
  loginPath: string;
  onRetry: () => void;
  className?: string;
};

const RevealStatus = ({
  failure,
  loginPath,
  onRetry,
  className,
}: TRevealStatusProps) => (
  <div
    role='status'
    className={cn(
      'text-center text-[11px] font-bold',
      PAGE_MUTED_TEXT_CLASS,
      failure === null && 'sr-only',
      className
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
