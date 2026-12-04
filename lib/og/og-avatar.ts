import { releaseResponseBody } from '@/lib/response-body';

export const MAX_AVATAR_BYTES = 1_000_000;

const HTTPS_PROTOCOL = 'https:';
const PRODUCT_HUNT_IMAGE_HOSTS = ['ph-avatars.imgix.net', 'ph-files.imgix.net'];
const AVATAR_TIMEOUT_MS = 3000;
const SUPPORTED_AVATAR_TYPES = ['image/png', 'image/jpeg'];

export function isAllowedAvatarUrl(value: string | null): value is string {
  if (!value) return false;
  const url = URL.parse(value);
  return (
    url !== null &&
    url.protocol === HTTPS_PROTOCOL &&
    PRODUCT_HUNT_IMAGE_HOSTS.includes(url.hostname)
  );
}

export function isDeclaredAvatarSizeAllowed(contentLength: string | null): boolean {
  if (contentLength === null) return true;
  const declaredBytes = Number(contentLength);
  return Number.isFinite(declaredBytes) && declaredBytes <= MAX_AVATAR_BYTES;
}

export async function readAvatarBytes(
  response: Response,
  maxBytes: number = MAX_AVATAR_BYTES,
): Promise<Uint8Array | null> {
  if (response.body === null) return null;

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let byteCount = 0;

  for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
    byteCount += chunk.value.byteLength;
    if (byteCount > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(chunk.value);
  }

  const bytes = new Uint8Array(byteCount);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

export async function loadAvatarDataUrl(avatarUrl: string | null): Promise<string | null> {
  if (!isAllowedAvatarUrl(avatarUrl)) return null;
  try {
    const response = await fetch(avatarUrl, {
      redirect: 'error',
      signal: AbortSignal.timeout(AVATAR_TIMEOUT_MS),
    });
    const mimeType = response.headers.get('content-type')?.split(';')[0]?.trim() ?? '';
    const isUsableAvatar =
      response.ok &&
      SUPPORTED_AVATAR_TYPES.includes(mimeType) &&
      isDeclaredAvatarSizeAllowed(response.headers.get('content-length'));
    if (!isUsableAvatar) {
      await releaseResponseBody(response);
      return null;
    }
    const bytes = await readAvatarBytes(response);
    if (bytes === null) return null;
    return `data:${mimeType};base64,${Buffer.from(bytes).toString('base64')}`;
  } catch (error) {
    console.error('Failed to load OG avatar', error);
    return null;
  }
}
