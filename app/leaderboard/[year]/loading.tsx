import LoadingPage from '@/components/LoadingPage';
import SkeletonBlock from '@/components/SkeletonBlock';
import { LEADERBOARD_LIST_CLASS } from '@/lib/styles/leaderboard-styles';
import {
  getPlaceholderKeys,
  LEADERBOARD_SKELETON_FILTER_COUNT,
  LEADERBOARD_SKELETON_ROW_COUNT,
} from '@/lib/styles/loading-skeleton';
import { PROFILE_LAYOUT_CLASS } from '@/lib/styles/profile-ui';
import { cn } from '@/lib/utils';

const LEADERBOARD_LAYOUT_CLASS = cn(PROFILE_LAYOUT_CLASS, 'lg:max-w-5xl');

const LeaderboardLoading = () => (
  <LoadingPage>
    <div className={LEADERBOARD_LAYOUT_CLASS}>
      <div className='flex min-w-0 flex-col gap-6'>
        <div className='flex flex-col gap-4'>
          <SkeletonBlock className='h-6 w-28' />
          <SkeletonBlock className='h-10 w-56' />
          <SkeletonBlock className='h-3 w-40' />
        </div>
        <div className='flex flex-wrap gap-2'>
          {getPlaceholderKeys(LEADERBOARD_SKELETON_FILTER_COUNT).map(key => (
            <SkeletonBlock key={key} className='h-8 w-20 rounded-full' />
          ))}
        </div>
      </div>

      <div className={LEADERBOARD_LIST_CLASS}>
        {getPlaceholderKeys(LEADERBOARD_SKELETON_ROW_COUNT).map(key => (
          <SkeletonBlock key={key} className='h-16 w-full rounded-2xl' />
        ))}
      </div>
    </div>
  </LoadingPage>
);

export default LeaderboardLoading;
