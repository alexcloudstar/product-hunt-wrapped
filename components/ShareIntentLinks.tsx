import type { ReactNode } from 'react';

import { SHARE_NETWORKS, getIntentUrl } from '@/lib/share-intents';
import { cn } from '@/lib/utils';

type TShareIntentLinksProps = {
  text: string;
  url: string;
  children?: ReactNode;
  className?: string;
};

export const SHARE_CHIP_CLASS =
  'flex-auto whitespace-nowrap min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 text-xs font-black text-white transition-all hover:bg-white/15 active:scale-95';

const SHARE_GROUP_LABEL = 'Share on social networks';
const NEW_TAB_LABEL_SUFFIX = '(opens in a new tab)';

const ShareIntentLinks = ({ text, url, children, className }: TShareIntentLinksProps) => (
  <div
    role='group'
    aria-label={SHARE_GROUP_LABEL}
    className={cn('flex w-full flex-wrap gap-2', className)}
  >
    {SHARE_NETWORKS.map((network) => (
      <a
        key={network.id}
        href={getIntentUrl(network.id, { text, url })}
        target='_blank'
        rel='noopener noreferrer'
        aria-label={`Share on ${network.label} ${NEW_TAB_LABEL_SUFFIX}`}
        className={SHARE_CHIP_CLASS}
      >
        {network.label}
      </a>
    ))}
    {children}
  </div>
);

export default ShareIntentLinks;
