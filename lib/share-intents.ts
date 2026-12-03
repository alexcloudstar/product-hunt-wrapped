export type ShareNetworkId = 'x' | 'linkedin' | 'threads';

export type ShareNetwork = {
  id: ShareNetworkId;
  label: string;
};

export type SharePayload = {
  text: string;
  url: string;
};

const X_INTENT_URL = 'https://x.com/intent/post';
const LINKEDIN_INTENT_URL = 'https://www.linkedin.com/sharing/share-offsite/';
const THREADS_INTENT_URL = 'https://www.threads.com/intent/post';

export const SHARE_NETWORKS: ShareNetwork[] = [
  { id: 'x', label: 'X' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'threads', label: 'Threads' },
];

const withParams = (baseUrl: string, params: Record<string, string>): string => {
  const query = Object.entries(params)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
  return `${baseUrl}?${query}`;
};

export function getIntentUrl(network: ShareNetworkId, { text, url }: SharePayload): string {
  switch (network) {
    case 'x':
      return withParams(X_INTENT_URL, { text, url });
    case 'threads':
      return withParams(THREADS_INTENT_URL, { text, url });
    case 'linkedin':
      return withParams(LINKEDIN_INTENT_URL, { url });
  }
}
