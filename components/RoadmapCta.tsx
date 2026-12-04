import { ArrowRight, Zap } from 'lucide-react';
import Link from 'next/link';

import { DIVIDER_CLASS, EYEBROW_CLASS } from '@/lib/styles/public-screen-styles';
import { ROADMAP_PATH } from '@/lib/roadmap';
import { FOCUS_RING_CLASS, ICON_SIZE_PX } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';

const ROADMAP_EYEBROW = `System_Update: ${WRAP_YEAR}_Protocols`;
const ROADMAP_LINK_LABEL = 'Influence the Roadmap';
const ROADMAP_CTA_CLASS = cn('flex flex-col items-center gap-3 pt-6', DIVIDER_CLASS);
const ROADMAP_LINK_CLASS = cn(
  'group flex items-center gap-2 rounded-full bg-white px-5 py-2.5 ring-1 ring-persona-ink/10 transition-all duration-300 hover:ring-persona',
  FOCUS_RING_CLASS,
);
const ZAP_ICON_CLASS = 'text-persona group-hover:animate-pulse';
const ROADMAP_LINK_TEXT_CLASS =
  'text-xs font-extrabold text-persona-muted transition-colors group-hover:text-persona-ink';
const ARROW_ICON_CLASS =
  'text-persona-ink/30 transition-all group-hover:translate-x-1 group-hover:text-persona';

const RoadmapCta = () => (
  <div className={ROADMAP_CTA_CLASS}>
    <p className={EYEBROW_CLASS}>{ROADMAP_EYEBROW}</p>
    <Link href={ROADMAP_PATH} className={ROADMAP_LINK_CLASS}>
      <Zap size={ICON_SIZE_PX.xs} aria-hidden='true' className={ZAP_ICON_CLASS} />
      <span className={ROADMAP_LINK_TEXT_CLASS}>{ROADMAP_LINK_LABEL}</span>
      <ArrowRight size={ICON_SIZE_PX.xs} aria-hidden='true' className={ARROW_ICON_CLASS} />
    </Link>
  </div>
);

export default RoadmapCta;
