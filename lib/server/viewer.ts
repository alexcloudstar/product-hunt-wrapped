import 'server-only';

import { updateTag } from 'next/cache';

import { LEADERBOARD_TAG } from '@/lib/leaderboard';
import type { TGetUserDataError } from '@/lib/ph-response';
import { deleteSession, getSessionToken } from '@/lib/session';
import { fetchViewerUsername } from '@/lib/viewer-username';
import {
  endSessionOnError,
  resolveViewer,
  runViewerWrite,
  type TViewerResult,
  type TViewerWriteResult,
} from '@/lib/viewer-write';

const getViewerOrFail = (): Promise<TViewerResult> =>
  resolveViewer({
    readToken: getSessionToken,
    fetchUsername: fetchViewerUsername,
    endSession: deleteSession,
  });

export const endSessionIfUnauthenticated = (error: TGetUserDataError): Promise<void> =>
  endSessionOnError(error, deleteSession);

export const writeLeaderboardAsViewer = (
  write: (username: string) => Promise<void>,
  failureMessage: string,
): Promise<TViewerWriteResult> =>
  runViewerWrite({
    getViewer: getViewerOrFail,
    write,
    onWritten: () => updateTag(LEADERBOARD_TAG),
    reportError: error => console.error(failureMessage, error),
  });
