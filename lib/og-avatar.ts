export const MAX_AVATAR_BYTES = 1_000_000;

const HTTPS_PROTOCOL = 'https:';
const PRODUCT_HUNT_IMAGE_HOSTS = ['ph-avatars.imgix.net', 'ph-files.imgix.net'];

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
