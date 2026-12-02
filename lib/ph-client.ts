import type { GetUserDataError } from './ph-response';

export const PH_GRAPHQL_URL = 'https://api.producthunt.com/v2/api/graphql';

type PhGraphqlPayload = {
  query: string;
  variables?: Record<string, unknown>;
};

export type PhGraphqlResult =
  | { ok: true; status: number; body: unknown }
  | { ok: false; error: GetUserDataError };

export const postPhGraphql = async (
  token: string,
  payload: PhGraphqlPayload,
  fetchImpl: typeof fetch = fetch,
): Promise<PhGraphqlResult> => {
  let response: Response;
  try {
    response = await fetchImpl(PH_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.error('Product Hunt request failed', error);
    return { ok: false, error: 'ph_error' };
  }

  if (!response.ok) {
    return { ok: true, status: response.status, body: undefined };
  }

  try {
    const body: unknown = await response.json();
    return { ok: true, status: response.status, body };
  } catch (error) {
    console.error('Product Hunt response was not valid JSON', response.status, error);
    return { ok: false, error: 'ph_error' };
  }
};
