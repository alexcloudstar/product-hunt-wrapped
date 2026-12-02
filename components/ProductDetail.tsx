import { cn } from '@/lib/utils';
import { getLaunchYear, type Launch } from '@/lib/year-stats';

type TProductDetailProps = {
  product: Launch;
};

const TILE_CLASS = 'bg-black/40 p-[clamp(0.75rem,4vw,1.5rem)] rounded-3xl';
const LARGE_TILE_NUMBER_CLASS =
  'text-[length:clamp(1.5rem,9vw,2.25rem)] leading-[calc(2.5/2.25)] font-black';
const SMALL_TILE_NUMBER_CLASS =
  'text-[length:clamp(1.25rem,6.5vw,1.5rem)] leading-[calc(2/1.5)] font-black';

const ProductDetail = ({ product }: TProductDetailProps) => (
  <div className='bg-white/5 border border-white/10 p-[clamp(1.25rem,6vw,2.5rem)] rounded-[3rem] backdrop-blur-3xl'>
    <div className='flex justify-between items-start gap-3 mb-10'>
      <div className='min-w-0'>
        <h3 className='text-3xl font-black mb-1 break-words'>{product.name}</h3>
        <span className='text-[10px] font-black uppercase text-white/30 tracking-widest'>
          {getLaunchYear(product)} Launch
        </span>
      </div>
      <div className='shrink-0 bg-[#FF6154] text-white px-4 py-1 rounded-full text-[10px] font-black uppercase'>
        Launch
      </div>
    </div>
    <div className='grid grid-cols-2 gap-4'>
      {product.dailyRank !== null && (
        <div className={TILE_CLASS}>
          <div className={cn(LARGE_TILE_NUMBER_CLASS, 'text-[#FF6154]')}>
            #{product.dailyRank}
          </div>
          <div className='text-[9px] font-bold opacity-30 uppercase mt-1'>
            Daily Rank
          </div>
        </div>
      )}
      <div className={TILE_CLASS}>
        <div className={LARGE_TILE_NUMBER_CLASS}>{product.votesCount}</div>
        <div className='text-[9px] font-bold opacity-30 uppercase mt-1'>
          Votes
        </div>
      </div>
      {product.weeklyRank !== null && (
        <div className={TILE_CLASS}>
          <div className={SMALL_TILE_NUMBER_CLASS}>#{product.weeklyRank}</div>
          <div className='text-[9px] font-bold opacity-30 uppercase mt-1'>
            Weekly
          </div>
        </div>
      )}
      <div className={TILE_CLASS}>
        <div className={SMALL_TILE_NUMBER_CLASS}>{product.commentsCount}</div>
        <div className='text-[9px] font-bold opacity-30 uppercase mt-1'>
          Comments
        </div>
      </div>
    </div>
  </div>
);

export default ProductDetail;
