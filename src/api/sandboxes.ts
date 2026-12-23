import { BASE_URL } from '../env.js';
import type { components } from './schema.js';

export type SandboxDto = components['schemas']['SandboxDto'];

export const POOL_ENV = 'TORRA_POOL';

const SANDBOX_PATH = '/torra/api/sandbox';

// These calls carry the clean key, so they use Node's fetch: Playwright's request API
// would copy the key's header into traces and into the call log of thrown errors.
async function send(
  fetchFn: typeof fetch,
  method: string,
  url: string,
  init: RequestInit,
): Promise<Response> {
  try {
    return await fetchFn(url, { ...init, method });
  } catch {
    throw new Error(`${method} ${SANDBOX_PATH} failed: network error`);
  }
}

async function failure(action: string, response: Response): Promise<Error> {
  const body = (await response.json().catch(() => undefined)) as
    { error?: { code?: string } } | undefined;
  return new Error(
    `${action} failed with ${response.status} (${body?.error?.code ?? 'no error code'})`,
  );
}

export async function createCleanSandbox(
  key: string,
  baseUrl: string = BASE_URL,
  fetchFn: typeof fetch = fetch,
): Promise<SandboxDto> {
  const url = `${baseUrl.replace(/\/+$/, '')}${SANDBOX_PATH}`;

  const created = await send(fetchFn, 'POST', url, {});
  if (created.status === 429) {
    throw new Error(
      'Torra allows 10 new sandboxes an hour from one address; wait for the next hour.',
    );
  }
  if (!created.ok) throw await failure('Creating a sandbox', created);
  const { id } = (await created.json()) as SandboxDto;

  const cleaned = await send(fetchFn, 'PATCH', url, {
    headers: {
      'Content-Type': 'application/json',
      'X-Torra-Sandbox': id,
      'X-Torra-Clean-Key': key,
    },
    body: JSON.stringify({ mode: 'clean', release: 'v1.0' }),
  });
  if (!cleaned.ok) throw await failure('Switching the sandbox to clean mode', cleaned);
  return (await cleaned.json()) as SandboxDto;
}

export function pickSandbox(pool: readonly string[], testId: string): string {
  if (pool.length === 0) throw new Error('The sandbox pool is empty.');
  let hash = 0;
  for (const char of testId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return pool[hash % pool.length] as string;
}
