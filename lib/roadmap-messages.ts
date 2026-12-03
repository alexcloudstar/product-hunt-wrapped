import {
  SUGGESTION_LIMIT_PER_WINDOW,
  SUGGESTION_MAX_LENGTH,
  SUGGESTION_MIN_LENGTH,
  VOTE_LIMIT_PER_WINDOW,
  type SuggestionFailureReason,
  type VoteFailureReason,
} from './roadmap-guard';

export type RoadmapNotice = {
  tone: 'error' | 'success';
  label: string;
  message: string;
};

const SERVER_ERROR_NOTICE: RoadmapNotice = {
  tone: 'error',
  label: 'SYSTEM_ERROR',
  message: 'Something broke on our side. Try again in a minute.',
};

export const SUGGESTION_ACCEPTED_NOTICE: RoadmapNotice = {
  tone: 'success',
  label: 'PROTOCOL_ACCEPTED',
  message: 'Thanks, your idea is on the list.',
};

const SUGGESTION_NOTICES: Record<SuggestionFailureReason, RoadmapNotice> = {
  too_short: {
    tone: 'error',
    label: 'INPUT_TOO_SHORT',
    message: `Ideas need at least ${SUGGESTION_MIN_LENGTH} characters.`,
  },
  too_long: {
    tone: 'error',
    label: 'INPUT_TOO_LONG',
    message: `Ideas can be at most ${SUGGESTION_MAX_LENGTH} characters. Trim it down a bit.`,
  },
  rate_limited: {
    tone: 'error',
    label: 'RATE_LIMITED',
    message: `You can send ${SUGGESTION_LIMIT_PER_WINDOW} ideas a day and you have hit that. Try again tomorrow.`,
  },
  server_error: SERVER_ERROR_NOTICE,
};

const VOTE_NOTICES: Record<VoteFailureReason, RoadmapNotice> = {
  invalid_suggestion: {
    tone: 'error',
    label: 'NOT_FOUND',
    message: 'That idea is no longer on the list. Refresh the page.',
  },
  already_voted: {
    tone: 'error',
    label: 'ALREADY_VOTED',
    message: 'You already voted for this one.',
  },
  rate_limited: {
    tone: 'error',
    label: 'RATE_LIMITED',
    message: `Your network has used its ${VOTE_LIMIT_PER_WINDOW} votes for this hour. Try again later.`,
  },
  server_error: SERVER_ERROR_NOTICE,
};

export function getSuggestionNotice(reason: SuggestionFailureReason): RoadmapNotice {
  return SUGGESTION_NOTICES[reason];
}

export function getVoteNotice(reason: VoteFailureReason): RoadmapNotice {
  return VOTE_NOTICES[reason];
}
