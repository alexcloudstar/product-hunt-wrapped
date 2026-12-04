import type { TGetUserDataError } from './ph-response';

export type TViewerResult =
  { ok: true; username: string } | { ok: false; error: TGetUserDataError };

export type TViewerWriteResult =
  { ok: true } | { ok: false; error: TGetUserDataError | 'db_error' };

type TViewerSource = {
  readToken: () => Promise<string | null>;
  fetchUsername: (token: string) => Promise<TViewerResult>;
  endSession: () => Promise<void>;
};

type TViewerWriteSteps = {
  getViewer: () => Promise<TViewerResult>;
  write: (username: string) => Promise<void>;
  onWritten: () => void;
  reportError: (error: unknown) => void;
};

const NO_SESSION: TViewerResult = { ok: false, error: 'unauthenticated' };
const WRITE_OK: TViewerWriteResult = { ok: true };
const WRITE_FAILED: TViewerWriteResult = { ok: false, error: 'db_error' };

export async function endSessionOnError(
  error: TGetUserDataError,
  endSession: () => Promise<void>,
): Promise<void> {
  if (error === 'unauthenticated') {
    await endSession();
  }
}

export async function resolveViewer({
  readToken,
  fetchUsername,
  endSession,
}: TViewerSource): Promise<TViewerResult> {
  const token = await readToken();
  if (token === null) {
    return NO_SESSION;
  }
  const viewer = await fetchUsername(token);
  if (!viewer.ok) {
    await endSessionOnError(viewer.error, endSession);
  }
  return viewer;
}

export async function runViewerWrite({
  getViewer,
  write,
  onWritten,
  reportError,
}: TViewerWriteSteps): Promise<TViewerWriteResult> {
  const viewer = await getViewer();
  if (!viewer.ok) {
    return viewer;
  }
  try {
    await write(viewer.username);
  } catch (error) {
    reportError(error);
    return WRITE_FAILED;
  }
  onWritten();
  return WRITE_OK;
}
