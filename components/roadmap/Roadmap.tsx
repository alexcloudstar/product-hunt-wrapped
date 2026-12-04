import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { HOME_PATH } from '@/lib/styles/profile-ui';
import { ACCENT_HIGHLIGHT_CLASS, PUBLIC_SCREEN_CLASS } from '@/lib/styles/public-screen-styles';
import { getRoadmapIntro, type TRoadmapSuggestion } from '@/lib/roadmap';
import {
  ROADMAP_EXIT_LABEL,
  ROADMAP_HERO_ACCENT,
  ROADMAP_HERO_LEAD,
  ROADMAP_STATUS_LABEL,
  ROADMAP_VERSION_LABEL,
} from '@/lib/copy/roadmap-copy';
import {
  EXIT_ICON_CLASS,
  EXIT_LINK_CLASS,
  HERO_ASIDE_CLASS,
  HERO_INTRO_CLASS,
  HERO_SECTION_CLASS,
  HERO_TITLE_CLASS,
  ROADMAP_CONTAINER_CLASS,
  ROADMAP_ICON_SIZE_PX,
  ROADMAP_NAV_CLASS,
  ROADMAP_SCREEN_CLASS,
  STATUS_LABEL_CLASS,
  VERSION_BLOCK_CLASS,
  VERSION_LABEL_CLASS,
} from '@/lib/styles/roadmap-styles';
import { getButtonClass } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

import RoadmapFooter from './RoadmapFooter';
import RoadmapIdeaList from './RoadmapIdeaList';
import SuggestionForm from './SuggestionForm';

type TRoadmapProps = {
  ideas: TRoadmapSuggestion[];
};

const Roadmap = ({ ideas }: TRoadmapProps) => (
  <main className={cn(PUBLIC_SCREEN_CLASS, ROADMAP_SCREEN_CLASS)}>
    <div className={ROADMAP_CONTAINER_CLASS}>
      <nav className={ROADMAP_NAV_CLASS}>
        <Link href={HOME_PATH} className={cn(getButtonClass('secondary'), EXIT_LINK_CLASS)}>
          <ArrowLeft
            size={ROADMAP_ICON_SIZE_PX.sm}
            aria-hidden='true'
            className={EXIT_ICON_CLASS}
          />
          <span>{ROADMAP_EXIT_LABEL}</span>
        </Link>
        <div className={VERSION_BLOCK_CLASS}>
          <div className={VERSION_LABEL_CLASS}>{ROADMAP_VERSION_LABEL}</div>
          <div className={STATUS_LABEL_CLASS}>{ROADMAP_STATUS_LABEL}</div>
        </div>
      </nav>

      <section className={HERO_SECTION_CLASS}>
        <div>
          <h1 className={HERO_TITLE_CLASS}>
            {ROADMAP_HERO_LEAD} <br />{' '}
            <span className={ACCENT_HIGHLIGHT_CLASS}>{ROADMAP_HERO_ACCENT}</span>
          </h1>
        </div>
        <div className={HERO_ASIDE_CLASS}>
          <p className={HERO_INTRO_CLASS}>{getRoadmapIntro()}</p>
          <SuggestionForm />
        </div>
      </section>

      <RoadmapIdeaList ideas={ideas} />

      <RoadmapFooter />
    </div>
  </main>
);

export default Roadmap;
