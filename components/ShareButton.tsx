'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

type TShareButtonProps = {
  shareText: string;
  className?: string;
};

const SHARE_LABEL = 'Share this page';
const LINK_COPIED_LABEL = 'Link copied';
const LINK_COPIED_DURATION_MS = 2000;
const ABORT_ERROR_NAME = 'AbortError';

const isShareCancelled = (error: unknown): boolean =>
  error instanceof DOMException && error.name === ABORT_ERROR_NAME;

const ShareButton = ({ shareText, className }: TShareButtonProps) => {
  const [isLinkCopied, setIsLinkCopied] = useState(false);

  useEffect(() => {
    if (!isLinkCopied) return;
    const timer = setTimeout(() => setIsLinkCopied(false), LINK_COPIED_DURATION_MS);
    return () => clearTimeout(timer);
  }, [isLinkCopied]);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ text: shareText, url });
        return;
      }
      if (!navigator.clipboard) return;
      await navigator.clipboard.writeText(url);
      setIsLinkCopied(true);
    } catch (error) {
      if (isShareCancelled(error)) return;
      console.error(error);
    }
  };

  return (
    <button
      type='button'
      onClick={handleShare}
      className={cn(
        'w-full min-h-11 rounded-xl bg-white/6 px-5 py-3 text-sm font-black text-white transition-all hover:bg-white/10 active:scale-95',
        className
      )}
    >
      <span aria-live='polite'>
        {isLinkCopied ? LINK_COPIED_LABEL : SHARE_LABEL}
      </span>
    </button>
  );
};

export default ShareButton;
