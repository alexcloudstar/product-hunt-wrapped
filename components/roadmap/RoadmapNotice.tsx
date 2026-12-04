import type { TRoadmapNotice } from '@/lib/copy/roadmap-messages';
import {
  NOTICE_CLASS,
  NOTICE_LABEL_CLASS,
  NOTICE_MESSAGE_CLASS,
  NOTICE_TONE_CLASS,
} from '@/lib/styles/roadmap-styles';
import { cn } from '@/lib/utils';

type TRoadmapNoticeProps = {
  notice: TRoadmapNotice | null;
  className?: string;
};

const RoadmapNotice = ({ notice, className }: TRoadmapNoticeProps) => (
  <p role='status' aria-live='polite' className={cn(NOTICE_CLASS, className)}>
    {notice && (
      <>
        <span className={cn(NOTICE_LABEL_CLASS, NOTICE_TONE_CLASS[notice.tone])}>
          {notice.label}
        </span>
        <span className={NOTICE_MESSAGE_CLASS}>{notice.message}</span>
      </>
    )}
  </p>
);

export default RoadmapNotice;
