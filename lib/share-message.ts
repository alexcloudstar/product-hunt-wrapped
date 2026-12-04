export type TShareMessage = {
  id: number;
  text: string | null;
};

const ID_STEP = 1;

export const INITIAL_SHARE_MESSAGE: TShareMessage = { id: 0, text: null };

export function nextShareMessage(previous: TShareMessage, text: string | null): TShareMessage {
  return { id: previous.id + ID_STEP, text };
}
