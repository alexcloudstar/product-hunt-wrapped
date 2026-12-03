export const THUMBNAILS_QUERY_NAME = 'LaunchThumbnails';

const getAlias = (index: number): string => `p${index}`;
const getVariableName = (index: number): string => `id${index}`;

export function buildThumbnailsQuery(launchIds: string[]): string {
  if (launchIds.length === 0) {
    throw new Error('buildThumbnailsQuery needs at least one launch id');
  }
  const declarations = launchIds.map((_, index) => `$${getVariableName(index)}: ID!`).join(', ');
  const lookups = launchIds
    .map(
      (_, index) =>
        `  ${getAlias(index)}: post(id: $${getVariableName(index)}) { thumbnail { url } }`,
    )
    .join('\n');
  return `query ${THUMBNAILS_QUERY_NAME}(${declarations}) {\n${lookups}\n}`;
}

export function buildThumbnailsVariables(launchIds: string[]): Record<string, string> {
  return Object.fromEntries(launchIds.map((launchId, index) => [getVariableName(index), launchId]));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readThumbnailUrl(post: unknown): string | null {
  if (!isRecord(post) || !isRecord(post.thumbnail)) {
    return null;
  }
  const { url } = post.thumbnail;
  return typeof url === 'string' && url !== '' ? url : null;
}

export function readThumbnailUrls(
  launchIds: string[],
  body: unknown,
): Record<string, string | null> {
  const data = isRecord(body) && isRecord(body.data) ? body.data : {};
  return Object.fromEntries(
    launchIds.map((launchId, index) => [launchId, readThumbnailUrl(data[getAlias(index)])]),
  );
}
