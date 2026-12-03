'use client';

import ManualCopyField from '@/components/ManualCopyField';
import ShareIntentLinks, { SHARE_CHIP_CLASS } from '@/components/ShareIntentLinks';
import ShareStatus from '@/components/ShareStatus';
import { useCopyText } from '@/components/useCopyText';
import { useShareMessage } from '@/components/useShareMessage';

type TPublicShareActionsProps = {
  text: string;
  url: string;
};

const COPY_LINK_LABEL = 'Copy link';
const MANUAL_COPY_LABEL = 'Copy this link';
const LINK_COPIED_MESSAGE = 'Link copied';
const COPY_FAILED_MESSAGE = "Couldn't copy. Select the link below instead.";

const PublicShareActions = ({ text, url }: TPublicShareActionsProps) => {
  const { shareMessage, showMessage } = useShareMessage();
  const { copyText, isManualCopyVisible } = useCopyText();

  const handleCopyLink = async () => {
    const isCopied = await copyText(url);
    showMessage(isCopied ? LINK_COPIED_MESSAGE : COPY_FAILED_MESSAGE);
  };

  return (
    <>
      <ShareIntentLinks text={text} url={url}>
        <button type='button' onClick={handleCopyLink} className={SHARE_CHIP_CLASS}>
          {COPY_LINK_LABEL}
        </button>
      </ShareIntentLinks>
      <ShareStatus message={shareMessage} />
      {isManualCopyVisible && <ManualCopyField label={MANUAL_COPY_LABEL} text={url} />}
    </>
  );
};

export default PublicShareActions;
