import type { RoadmapNotice as Notice } from '@/lib/roadmap-messages';
import { cn } from '@/lib/utils';

const TONE_CLASS: Record<Notice['tone'], string> = {
  error: 'bg-ph text-ph-ink',
  success: 'bg-white text-persona-ink ring-1 ring-persona-ink/15',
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
              'mr-2 rounded-md px-1.5 py-0.5 font-extrabold uppercase tracking-widest',
              TONE_CLASS[notice.tone]
            )}
          >
            {notice.label}
          </span>
          <span className='text-persona-ink'>{notice.message}</span>
        </>
      )}
    </p>
  );
}
