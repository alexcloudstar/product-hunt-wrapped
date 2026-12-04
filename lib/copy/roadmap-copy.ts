import { WRAP_YEAR } from '@/lib/year';

export const ROADMAP_PAGE_TITLE = 'Roadmap';
export const ROADMAP_PAGE_DESCRIPTION = 'Suggest and upvote what PH Wrapped builds next.';

export const ROADMAP_EXIT_LABEL = 'Exit_System';
export const ROADMAP_VERSION_LABEL = 'ROADMAP_v2.0.26';
export const ROADMAP_STATUS_LABEL = 'Status: Open_Protocol';
export const ROADMAP_HERO_LEAD = 'Build';
export const ROADMAP_HERO_ACCENT = 'Next.';

export const SUGGESTION_INPUT_LABEL = 'Input_New_Protocol:';
export const SUGGESTION_PLACEHOLDER = 'TYPE_YOUR_IDEA_HERE';
export const SUGGESTION_PENDING_PLACEHOLDER = 'INITIALIZING...';
export const SUGGESTION_SUBMIT_LABEL = 'Submit';
export const SUGGESTION_SUBMITTING_LABEL = 'Submitting';
export const SUGGESTION_REVIEW_NOTE = '*All submissions are peer-reviewed by the community.';

export const VOTES_LABEL = 'Confirmed_Votes';
const UPVOTE_LABEL_PREFIX = 'Upvote';

export const ROADMAP_LOAD_LABEL = 'System_Load';
export const ROADMAP_ENCRYPTION_LABEL = 'Encryption: DISABLED';
export const ROADMAP_AUTH_LABEL = 'Auth: OPEN_ACCESS';
export const ROADMAP_FOOTER_CREDIT = `Product_Hunt_Wrapped_${WRAP_YEAR}`;

export const getUpvoteLabel = (title: string): string => `${UPVOTE_LABEL_PREFIX} ${title}`;
