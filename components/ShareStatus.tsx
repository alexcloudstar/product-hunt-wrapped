import type { TShareMessage } from '@/lib/share-message';
import { cn } from '@/lib/utils';

type TShareStatusProps = {
  message: TShareMessage;
  className?: string;
};

const ShareStatus = ({ message, className }: TShareStatusProps) => (
  <p
    role='status'
    className={cn(
      'text-center text-label font-bold text-persona-muted',
      message.text === null && 'sr-only',
      className,
    )}
  >
    <span key={message.id}>{message.text}</span>
  </p>
);

export default ShareStatus;
