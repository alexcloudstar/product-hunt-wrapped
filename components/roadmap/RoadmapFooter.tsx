import { DIVIDER_CLASS } from '@/lib/styles/public-screen-styles';
import {
  ROADMAP_AUTH_LABEL,
  ROADMAP_ENCRYPTION_LABEL,
  ROADMAP_FOOTER_CREDIT,
  ROADMAP_LOAD_LABEL,
} from '@/lib/copy/roadmap-copy';
import {
  FOOTER_BLOCK_CLASS,
  FOOTER_CREDIT_CLASS,
  ROADMAP_FOOTER_CLASS,
} from '@/lib/styles/roadmap-styles';
import { cn } from '@/lib/utils';

import RoadmapLoadBar from './RoadmapLoadBar';

const RoadmapFooter = () => (
  <footer className={cn(ROADMAP_FOOTER_CLASS, DIVIDER_CLASS, 'text-persona-muted')}>
    <div className={FOOTER_BLOCK_CLASS}>
      <div>{ROADMAP_LOAD_LABEL}</div>
      <RoadmapLoadBar />
    </div>
    <div className={FOOTER_BLOCK_CLASS}>
      <div>{ROADMAP_ENCRYPTION_LABEL}</div>
      <div>{ROADMAP_AUTH_LABEL}</div>
    </div>
    <div className={FOOTER_CREDIT_CLASS}>{ROADMAP_FOOTER_CREDIT}</div>
  </footer>
);

export default RoadmapFooter;
