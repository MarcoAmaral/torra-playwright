/**
 * The `error.code` of a response body and nothing else, so a failed assertion never prints the rest
 * of the body, which can echo a sandbox id.
 */
export async function errorCode(response: {
  json(): Promise<unknown>;
}): Promise<string | undefined> {
  const body = (await response.json().catch(() => undefined)) as
    { error?: { code?: string } } | undefined;
  return body?.error?.code;
}
