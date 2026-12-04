'use client';

import type { ImageLoaderProps } from 'next/image';

const IMGIX_URL_PATTERN = /^https:\/\/ph-(avatars|files)\.imgix\.net\//;
const AUTO_PARAM = 'auto';
const AUTO_FORMAT = 'format';
const AUTO_SEPARATOR = ',';
const FIT_PARAM = 'fit';
const FIT_CROP = 'crop';
const WIDTH_PARAM = 'w';
const HEIGHT_PARAM = 'h';

const getAutoValue = (params: URLSearchParams): string => {
  const values = new Set(params.getAll(AUTO_PARAM).flatMap(value => value.split(AUTO_SEPARATOR)));
  values.add(AUTO_FORMAT);
  return [...values].join(AUTO_SEPARATOR);
};

export default function imgixLoader({ src, width }: ImageLoaderProps): string {
  if (!IMGIX_URL_PATTERN.test(src)) return src;

  const url = new URL(src);
  const params = url.searchParams;
  params.set(AUTO_PARAM, getAutoValue(params));
  params.set(FIT_PARAM, FIT_CROP);
  params.set(WIDTH_PARAM, String(width));
  params.delete(HEIGHT_PARAM);
  return url.href;
}
