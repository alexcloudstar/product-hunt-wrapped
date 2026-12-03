'use client';

import { useEffect, useState } from 'react';

import {
  INITIAL_SHARE_MESSAGE,
  nextShareMessage,
  type ShareMessage,
} from '@/lib/share-message';
import { cn } from '@/lib/utils';

type TShareButtonProps = {
  shareText: string;
  className?: string;
};

const SHARE_LABEL = 'Share this page';
const LINK_COPIED_LABEL = 'Link copied';
const SHARE_FAILED_LABEL = "Couldn't share this page";
const SHARE_MESSAGE_DURATION_MS = 2000;
const ABORT_ERROR_NAME = 'AbortError';

const isShareCancelled = (error: unknown): boolean =>
  error instanceof DOMException && error.name === ABORT_ERROR_NAME;

const ShareButton = ({ shareText, className }: TShareButtonProps) => {
  const [shareMessage, setShareMessage] =
    useState<ShareMessage>(INITIAL_SHARE_MESSAGE);

  const showMessage = (text: string | null) =>
    setShareMessage((previous) => nextShareMessage(previous, text));

  useEffect(() => {
    if (shareMessage.text === null) return;
    const timer = setTimeout(() => showMessage(null), SHARE_MESSAGE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [shareMessage]);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ text: shareText, url });
        return;
      }
      if (!navigator.clipboard) {
        showMessage(SHARE_FAILED_LABEL);
        return;
      }
      await navigator.clipboard.writeText(url);
      showMessage(LINK_COPIED_LABEL);
    } catch (error) {
      if (isShareCancelled(error)) return;
      console.error('Failed to share public page', error);
      showMessage(SHARE_FAILED_LABEL);
    }
  };

  return (
    <>
      <button
        type='button'
        onClick={handleShare}
        className={cn(
          'w-full min-h-11 rounded-xl bg-white/6 px-5 py-3 text-sm font-black text-white transition-all hover:bg-white/10 active:scale-95',
          className
        )}
      >
        {SHARE_LABEL}
      </button>
      <p
        role='status'
        className={cn(
          'text-center text-[11px] font-bold text-white/60',
          shareMessage.text === null && 'sr-only'
        )}
      >
        <span key={shareMessage.id}>{shareMessage.text}</span>
      </p>
    </>
  );
};

export default ShareButton;
