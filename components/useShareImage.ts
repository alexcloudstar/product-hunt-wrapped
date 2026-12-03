import { toBlob } from 'html-to-image';
import { useCallback, useEffect, useState, type RefObject } from 'react';

export type ShareImageStatus = 'rendering' | 'ready' | 'failed';

export type ShareImage = {
  status: ShareImageStatus;
  blob: Blob | null;
  renderImage: () => Promise<Blob>;
};

type RenderResult = {
  key: string;
  blob: Blob | null;
};

type RenderOptions = NonNullable<Parameters<typeof toBlob>[1]>;

export const PNG_MIME_TYPE = 'image/png';

const PIXEL_RATIO = 3;
const IMAGE_TAG_NAME = 'IMG';
const ERROR_MESSAGES = {
  emptyRender: 'Share image render returned no data',
  cardNotMounted: 'Share card is not mounted',
};
const LOG_MESSAGES = {
  retryWithoutAvatar: 'Share image render failed, retrying without the avatar',
  preRenderFailed: 'Failed to pre-render the share image',
};
const RENDER_OPTIONS: RenderOptions = { cacheBust: true, pixelRatio: PIXEL_RATIO };
const RENDER_WITHOUT_IMAGES_OPTIONS: RenderOptions = {
  ...RENDER_OPTIONS,
  filter: (node: HTMLElement) => node.tagName !== IMAGE_TAG_NAME,
};

const waitForCardAssets = async (node: HTMLElement): Promise<void> => {
  await document.fonts.ready;
  const images = Array.from(node.querySelectorAll('img'));
  await Promise.allSettled(images.map((image) => image.decode()));
};

const toPngBlob = async (
  node: HTMLElement,
  options: RenderOptions
): Promise<Blob> => {
  const blob = await toBlob(node, options);
  if (blob === null) throw new Error(ERROR_MESSAGES.emptyRender);
  return blob;
};

const renderShareImage = async (node: HTMLElement): Promise<Blob> => {
  await waitForCardAssets(node);
  try {
    return await toPngBlob(node, RENDER_OPTIONS);
  } catch (error) {
    console.error(LOG_MESSAGES.retryWithoutAvatar, error);
    return toPngBlob(node, RENDER_WITHOUT_IMAGES_OPTIONS);
  }
};

const getStatus = (result: RenderResult | null): ShareImageStatus => {
  if (result === null) return 'rendering';
  return result.blob === null ? 'failed' : 'ready';
};

export const useShareImage = (
  cardRef: RefObject<HTMLElement | null>,
  renderKey: string
): ShareImage => {
  const [result, setResult] = useState<RenderResult | null>(null);

  const renderImage = useCallback(async () => {
    const node = cardRef.current;
    if (node === null) throw new Error(ERROR_MESSAGES.cardNotMounted);
    return renderShareImage(node);
  }, [cardRef]);

  useEffect(() => {
    let isCurrent = true;
    renderImage().then(
      (blob) => {
        if (isCurrent) setResult({ key: renderKey, blob });
      },
      (error: unknown) => {
        console.error(LOG_MESSAGES.preRenderFailed, error);
        if (isCurrent) setResult({ key: renderKey, blob: null });
      }
    );
    return () => {
      isCurrent = false;
    };
  }, [renderImage, renderKey]);

  const currentResult = result?.key === renderKey ? result : null;
  return {
    status: getStatus(currentResult),
    blob: currentResult?.blob ?? null,
    renderImage,
  };
};
