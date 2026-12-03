import type { RoadmapNotice as Notice } from '@/lib/roadmap-messages';
import { cn } from '@/lib/utils';

const TONE_CLASS: Record<Notice['tone'], string> = {
  error: 'text-[#FF6154]',
  success: 'text-white',
};

export default function RoadmapNotice({
  notice,
  className,
}: {
  notice: Notice | null;
  className?: string;
}) {
  return (
    <p role='status' aria-live='polite' className={cn('text-xs leading-relaxed', className)}>
      {notice && (
        <>
          <span
            className={cn(
              'mr-2 font-black uppercase tracking-widest',
              TONE_CLASS[notice.tone]
            )}
          >
            {notice.label}
          </span>
          <span className='font-sans text-white/80'>{notice.message}</span>
        </>
      )}
    </p>
  );
}
