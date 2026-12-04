import { useState } from 'react';

const CLIPBOARD_UNAVAILABLE_ERROR = 'Clipboard is not available';
const COPY_FAILED_LOG = 'Failed to copy to the clipboard';

export const useCopyText = () => {
  const [isManualCopyVisible, setIsManualCopyVisible] = useState(false);

  const copyText = async (text: string): Promise<boolean> => {
    try {
      if (!navigator.clipboard) throw new Error(CLIPBOARD_UNAVAILABLE_ERROR);
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      console.error(COPY_FAILED_LOG, error);
      setIsManualCopyVisible(true);
      return false;
    }
  };

  return { copyText, isManualCopyVisible };
};
