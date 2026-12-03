import { Copy, Download, Share2 } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';

import ManualCopyField from '@/components/ManualCopyField';
import ShareIntentLinks from '@/components/ShareIntentLinks';
import ShareStatus from '@/components/ShareStatus';
import { useCopyText } from '@/components/useCopyText';
import { PNG_MIME_TYPE, type ShareImage } from '@/components/useShareImage';
import { useShareMessage } from '@/components/useShareMessage';
import { SHARE_MESSAGES } from '@/lib/feedback-messages';
import {
  FINAL_CARD_ACTIONS_CLASS,
  FINAL_CARD_LEAD_VARIANT,
  FINAL_CARD_SECTION_GAP_CLASS,
  FINAL_CARD_SUPPORT_VARIANT,
  FINAL_CARD_WIDTH_CLASS,
  SHARE_CHIP_CLASS,
  getFinalCardButtonClass,
} from '@/lib/final-card-styles';
import {
  getIntentText,
  getResultText,
  getShareSheetText,
  type ShareCardModel,
} from '@/lib/share';
import { cn } from '@/lib/utils';

type TShareActionsProps = {
  model: ShareCardModel;
  image: ShareImage;
  imageFileName: string;
};

const ICON_SIZE = 16;
const ABORT_ERROR_NAME = 'AbortError';
const PROBE_FILE_NAME = 'probe.png';
const OBJECT_URL_REVOKE_DELAY_MS = 1000;
const LABELS = {
  shareImage: 'Share image',
  save: 'Save',
  saving: 'Saving...',
  preparing: 'Preparing...',
  copyResult: 'Copy my result',
  copy: 'Copy',
  manualCopy: 'Copy this text',
};
const LOG_MESSAGES = {
  shareFailed: 'Failed to share the wrap image',
  saveFailed: 'Failed to save the wrap image',
};

const isShareCancelled = (error: unknown): boolean =>
  error instanceof DOMException && error.name === ABORT_ERROR_NAME;

const subscribeToNothing = () => () => {};

const getCanShareFiles = (): boolean =>
  typeof navigator.canShare === 'function' &&
  navigator.canShare({ files: [new File([], PROBE_FILE_NAME, { type: PNG_MIME_TYPE })] });

const getServerCanShareFiles = (): boolean => false;

const downloadBlob = (blob: Blob, fileName: string) => {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = fileName;
  link.href = objectUrl;
  link.click();
  setTimeout(() => URL.revokeObjectURL(objectUrl), OBJECT_URL_REVOKE_DELAY_MS);
};

const getSaveLabel = (isPreparing: boolean, isSaving: boolean): string => {
  if (isPreparing) return LABELS.preparing;
  return isSaving ? LABELS.saving : LABELS.save;
};

const ShareActions = ({ model, image, imageFileName }: TShareActionsProps) => {
  const canShareFiles = useSyncExternalStore(
    subscribeToNothing,
    getCanShareFiles,
    getServerCanShareFiles
  );
  const { shareMessage, showMessage } = useShareMessage();
  const { copyText, isManualCopyVisible } = useCopyText();
  const [isSaving, setIsSaving] = useState(false);
  const resultText = getResultText(model);
  const isPreparing = image.status === 'rendering';

  const shareFile = (blob: Blob) =>
    navigator.share({
      files: [new File([blob], imageFileName, { type: PNG_MIME_TYPE })],
      text: getShareSheetText(model),
    });

  const handleShareImage = async () => {
    showMessage(null);
    try {
      await (image.blob ? shareFile(image.blob) : image.renderImage().then(shareFile));
    } catch (error) {
      if (isShareCancelled(error)) return;
      console.error(LOG_MESSAGES.shareFailed, error);
      showMessage(SHARE_MESSAGES.shareFailed);
    }
  };

  const handleSave = async () => {
    showMessage(null);
    setIsSaving(true);
    try {
      downloadBlob(image.blob ?? (await image.renderImage()), imageFileName);
    } catch (error) {
      console.error(LOG_MESSAGES.saveFailed, error);
      showMessage(SHARE_MESSAGES.saveFailed);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopy = async () => {
    const isCopied = await copyText(resultText);
    showMessage(isCopied ? SHARE_MESSAGES.copied : SHARE_MESSAGES.copyFailed);
  };

  const saveButton = (
    <button
      type='button'
      onClick={handleSave}
      disabled={isPreparing || isSaving}
      className={getFinalCardButtonClass(
        canShareFiles ? FINAL_CARD_SUPPORT_VARIANT : FINAL_CARD_LEAD_VARIANT
      )}
    >
      <Download size={ICON_SIZE} aria-hidden='true' />
      {getSaveLabel(isPreparing, isSaving)}
    </button>
  );

  return (
    <>
      <div className={FINAL_CARD_ACTIONS_CLASS}>
        {canShareFiles ? (
          <>
            <button
              type='button'
              onClick={handleShareImage}
              disabled={isPreparing}
              className={getFinalCardButtonClass(FINAL_CARD_LEAD_VARIANT)}
            >
              <Share2 size={ICON_SIZE} aria-hidden='true' />
              {isPreparing ? LABELS.preparing : LABELS.shareImage}
            </button>
            {saveButton}
          </>
        ) : (
          <>
            {saveButton}
            <button
              type='button'
              onClick={handleCopy}
              className={getFinalCardButtonClass(FINAL_CARD_SUPPORT_VARIANT)}
            >
              <Copy size={ICON_SIZE} aria-hidden='true' />
              {LABELS.copyResult}
            </button>
          </>
        )}
      </div>
      <ShareIntentLinks
        text={getIntentText(model)}
        url={model.linkUrl}
        className={cn(FINAL_CARD_WIDTH_CLASS, FINAL_CARD_SECTION_GAP_CLASS)}
      >
        {canShareFiles && (
          <button
            type='button'
            onClick={handleCopy}
            aria-label={LABELS.copyResult}
            className={SHARE_CHIP_CLASS}
          >
            {LABELS.copy}
          </button>
        )}
      </ShareIntentLinks>
      <ShareStatus
        message={shareMessage}
        className={cn(FINAL_CARD_WIDTH_CLASS, FINAL_CARD_SECTION_GAP_CLASS)}
      />
      {isManualCopyVisible && (
        <ManualCopyField
          label={LABELS.manualCopy}
          text={resultText}
          className={cn(FINAL_CARD_WIDTH_CLASS, FINAL_CARD_SECTION_GAP_CLASS)}
        />
      )}
    </>
  );
};

export default ShareActions;
