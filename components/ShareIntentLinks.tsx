import type { ReactNode } from 'react';

import { SHARE_CHIP_CLASS, SHARE_CHIP_ROW_CLASS } from '@/lib/final-card-styles';
import { SHARE_NETWORKS, getIntentUrl } from '@/lib/share-intents';
import { cn } from '@/lib/utils';

type TShareIntentLinksProps = {
  text: string;
  url: string;
  children?: ReactNode;
  className?: string;
};

export { SHARE_CHIP_CLASS };

const SHARE_GROUP_LABEL = 'Share on social networks';
const NEW_TAB_LABEL_SUFFIX = '(opens in a new tab)';

const ShareIntentLinks = ({ text, url, children, className }: TShareIntentLinksProps) => (
  <div
    role='group'
    aria-label={SHARE_GROUP_LABEL}
    className={cn(SHARE_CHIP_ROW_CLASS, className)}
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
