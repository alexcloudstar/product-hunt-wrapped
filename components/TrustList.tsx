import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

import { getStatsDisclosure } from '@/lib/copy/auth-messages';
import { INLINE_LINK_CLASS } from '@/lib/styles/public-screen-styles';
import { ICON_SIZE_PX } from '@/lib/styles/ui-styles';

const GITHUB_URL = 'https://github.com/alexcloudstar/product-hunt-wrapped';
const OPEN_SOURCE_LEAD = 'Open source:';
const OPEN_SOURCE_LINK_LABEL = 'see the code on GitHub';
const TRUST_LINES = [
  'Read-only: we read your launches, votes and ranks',
  'Your login is never stored and expires in 1 hour',
  getStatsDisclosure(),
];
const TRUST_LIST_CLASS = 'space-y-2 text-xs font-medium text-persona-muted';
const TRUST_ITEM_CLASS = 'flex items-start gap-2';
const CHECK_ICON_CLASS = 'mt-0.5 shrink-0 text-persona';

type TTrustItemProps = {
  children: ReactNode;
};

const TrustItem = ({ children }: TTrustItemProps) => (
  <li className={TRUST_ITEM_CLASS}>
    <Check size={ICON_SIZE_PX.sm} aria-hidden='true' className={CHECK_ICON_CLASS} />
    <span>{children}</span>
  </li>
);

const TrustList = () => (
  <ul className={TRUST_LIST_CLASS}>
    {TRUST_LINES.map(line => (
      <TrustItem key={line}>{line}</TrustItem>
    ))}
    <TrustItem>
      {OPEN_SOURCE_LEAD}{' '}
      <a href={GITHUB_URL} target='_blank' rel='noopener noreferrer' className={INLINE_LINK_CLASS}>
        {OPEN_SOURCE_LINK_LABEL}
      </a>
    </TrustItem>
  </ul>
);

export default TrustList;
