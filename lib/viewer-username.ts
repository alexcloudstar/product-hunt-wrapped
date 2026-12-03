import { postPhGraphql } from './ph-client';
import { VIEWER_USERNAME_QUERY } from './ph-query';
import { classifyViewerUsername } from './ph-response';

export const fetchViewerUsername = async (
  token: string,
): Promise<ReturnType<typeof classifyViewerUsername>> => {
  const response = await postPhGraphql(token, { query: VIEWER_USERNAME_QUERY });

  if (!response.ok) {
    return response;
  }

  return classifyViewerUsername(response.status, response.body);
};
