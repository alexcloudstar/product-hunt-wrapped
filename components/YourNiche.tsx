import { Tag } from 'lucide-react';

import type { NicheCopy } from '@/lib/launch-topics';

type TYourNicheProps = {
  copy: NicheCopy;
};

const KICKER_LABEL = 'Your niche';
const ICON_SIZE = 40;

const YourNiche = ({ copy }: TYourNicheProps) => (
  <div className='text-center'>
    <div className='mb-[clamp(1.25rem,5dvh,2.5rem)] opacity-20 flex justify-center'>
      <Tag className='text-ph' size={ICON_SIZE} aria-hidden />
    </div>
    <div className='text-ph font-black uppercase tracking-[0.4em] text-[10px] mb-[clamp(0.75rem,3dvh,1.25rem)]'>
      {KICKER_LABEL}
    </div>
    <p className='text-white/50 font-bold uppercase text-xs tracking-widest'>{copy.lead}</p>
    <h2 className='mt-3 text-4xl font-black italic uppercase leading-none tracking-tighter break-words text-ph'>
      {copy.topic}
    </h2>
    <p className='mt-5 text-white/50 font-bold uppercase text-xs tracking-widest'>{copy.sub}</p>
  </div>
);

export default YourNiche;
