import type { TGetUserDataError } from './ph-response';

export const PH_GRAPHQL_URL = 'https://api.producthunt.com/v2/api/graphql';

type TPhGraphqlPayload = {
  query: string;
  variables?: Record<string, unknown>;
};

type TPhGraphqlResult =
  { ok: true; status: number; body: unknown } | { ok: false; error: TGetUserDataError };

export const postPhGraphql = async (
  token: string,
  payload: TPhGraphqlPayload,
  fetchImpl: typeof fetch = fetch,
): Promise<TPhGraphqlResult> => {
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
