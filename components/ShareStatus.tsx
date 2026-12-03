import type { ShareMessage } from '@/lib/share-message';
import { cn } from '@/lib/utils';

type TShareStatusProps = {
  message: ShareMessage;
  className?: string;
};

const ShareStatus = ({ message, className }: TShareStatusProps) => (
  <p
    role='status'
    className={cn(
      'text-center text-[11px] font-bold text-persona-ink/70',
      message.text === null && 'sr-only',
      className
    )}
  >
    <span key={message.id}>{message.text}</span>
  </p>
);

export default ShareStatus;
