import { useCallback, useEffect, useState } from 'react';

import {
  INITIAL_SHARE_MESSAGE,
  nextShareMessage,
  type ShareMessage,
} from '@/lib/share-message';

const SHARE_MESSAGE_DURATION_MS = 4000;

export const useShareMessage = () => {
  const [shareMessage, setShareMessage] = useState<ShareMessage>(INITIAL_SHARE_MESSAGE);

  const showMessage = useCallback(
    (text: string | null) => setShareMessage((previous) => nextShareMessage(previous, text)),
    []
  );

  useEffect(() => {
    if (shareMessage.text === null) return;
    const timer = setTimeout(() => showMessage(null), SHARE_MESSAGE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [shareMessage, showMessage]);

  return { shareMessage, showMessage };
};
