export async function releaseResponseBody(response: Response): Promise<void> {
  try {
    await response.body?.cancel();
  } catch (error) {
    console.error('Failed to release response body', response.url, error);
  }
}
