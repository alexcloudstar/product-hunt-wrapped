export type ShareMessage = {
  id: number;
  text: string | null;
};

const ID_STEP = 1;

export const INITIAL_SHARE_MESSAGE: ShareMessage = { id: 0, text: null };

export function nextShareMessage(
  previous: ShareMessage,
  text: string | null
): ShareMessage {
  return { id: previous.id + ID_STEP, text };
}
