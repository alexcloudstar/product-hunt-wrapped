import type { TProfileLoad } from './profile-load';

export const PROFILE_LOADING_TEXT = 'Loading your profile';
export const PROFILE_LOADED_TEXT = 'Profile loaded';
const SILENT_TEXT = '';

export function getProfileStatusText(load: TProfileLoad): string {
  if (load.status === 'loading') return PROFILE_LOADING_TEXT;
  if (load.status === 'ready') return PROFILE_LOADED_TEXT;
  return SILENT_TEXT;
}
