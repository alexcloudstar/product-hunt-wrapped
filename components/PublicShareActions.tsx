'use client';

import ManualCopyField from '@/components/ManualCopyField';
import ShareIntentLinks, { SHARE_CHIP_CLASS } from '@/components/ShareIntentLinks';
import ShareStatus from '@/components/ShareStatus';
import { useCopyText } from '@/hooks/useCopyText';
import { useShareMessage } from '@/hooks/useShareMessage';
import { PUBLIC_SHARE_MESSAGES } from '@/lib/copy/feedback-messages';
import { PUBLIC_SHARE_ROW_CLASS, PUBLIC_SHARE_STATUS_CLASS } from '@/lib/styles/profile-ui';

type TPublicShareActionsProps = {
  text: string;
  url: string;
};

const COPY_LINK_LABEL = 'Copy link';
const MANUAL_COPY_LABEL = 'Copy this link';

const PublicShareActions = ({ text, url }: TPublicShareActionsProps) => {
  const { shareMessage, showMessage } = useShareMessage();
  const { copyText, isManualCopyVisible } = useCopyText();

  const handleCopyLink = async () => {
    const isCopied = await copyText(url);
    showMessage(isCopied ? PUBLIC_SHARE_MESSAGES.copied : PUBLIC_SHARE_MESSAGES.copyFailed);
  };

  return (
    <>
      <ShareIntentLinks text={text} url={url} className={PUBLIC_SHARE_ROW_CLASS}>
        <button type='button' onClick={handleCopyLink} className={SHARE_CHIP_CLASS}>
          {COPY_LINK_LABEL}
        </button>
      </ShareIntentLinks>
      <ShareStatus message={shareMessage} className={PUBLIC_SHARE_STATUS_CLASS} />
      {isManualCopyVisible && <ManualCopyField label={MANUAL_COPY_LABEL} text={url} />}
    </>
  );
};

export default PublicShareActions;
