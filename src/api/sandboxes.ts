import { BASE_URL, torraUrl } from '../env.ts';
import type { components } from './schema.js';

export type SandboxDto = components['schemas']['SandboxDto'];

export const POOL_ENV = 'TORRA_POOL';

const REQUEST_TIMEOUT_MS = 10_000;
const SANDBOX_PATH = '/torra/api/sandbox';

// These calls carry the clean key, so they use Node's fetch: Playwright's request API
// would copy the key's header into traces and into the call log of thrown errors.
async function send(
  fetchFn: typeof fetch,
  method: string,
  url: string,
  init: RequestInit,
): Promise<Response> {
  // Only a reason string leaves this function: the error itself could name the host or headers.
  const result = await fetchFn(url, {
    ...init,
    method,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  }).catch((error: unknown) =>
    error instanceof Error && error.name === 'TimeoutError' ? 'timed out' : 'network error',
  );
  if (typeof result === 'string') throw new Error(`${method} ${SANDBOX_PATH} failed: ${result}`);
  return result;
}

async function failure(action: string, response: Response): Promise<Error> {
  const body = (await response.json().catch(() => undefined)) as
    { error?: { code?: string } } | undefined;
  return new Error(
    `${action} failed with ${response.status} (${body?.error?.code ?? 'no error code'})`,
  );
}

export async function makeClean(
  id: string,
  key: string,
  baseUrl: string = BASE_URL,
  fetchFn: typeof fetch = fetch,
): Promise<SandboxDto> {
  const cleaned = await send(fetchFn, 'PATCH', torraUrl(SANDBOX_PATH, baseUrl), {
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

export async function createCleanSandbox(
  key: string,
  baseUrl: string = BASE_URL,
  fetchFn: typeof fetch = fetch,
  onCreated?: (id: string) => void,
): Promise<SandboxDto> {
  const url = torraUrl(SANDBOX_PATH, baseUrl);

  const created = await send(fetchFn, 'POST', url, {});
  if (created.status === 429) {
    throw new Error(
      'Torra allows 10 new sandboxes an hour from one address; wait for the next hour.',
    );
  }
  if (!created.ok) throw await failure('Creating a sandbox', created);
  const { id } = (await created.json()) as SandboxDto;
  onCreated?.(id);

  return makeClean(id, key, baseUrl, fetchFn);
}

// Torra only asks for the clean key when a PATCH sets mode to clean, so a clean sandbox's id is
// enough to use clean mode. Switching to standard needs no key, and leaves nothing to leak.
async function release(
  id: string,
  baseUrl: string,
  fetchFn: typeof fetch,
): Promise<string | undefined> {
  try {
    const response = await fetchFn(torraUrl(SANDBOX_PATH, baseUrl), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-Torra-Sandbox': id },
      body: JSON.stringify({ mode: 'standard' }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    // An unknown or expired sandbox (401, 404) can no longer be used, so it counts as released.
    const gone = response.status === 401 || response.status === 404;
    return response.ok || gone ? undefined : `HTTP ${response.status}`;
  } catch {
    return 'network error';
  }
}

export async function releaseSandbox(
  id: string,
  baseUrl: string = BASE_URL,
  fetchFn: typeof fetch = fetch,
): Promise<void> {
  const problem = await release(id, baseUrl, fetchFn);
  if (problem) throw new Error(`Switching a sandbox back to standard mode failed: ${problem}`);
}

export async function releaseAllSandboxes(
  ids: readonly string[],
  baseUrl: string = BASE_URL,
  fetchFn: typeof fetch = fetch,
): Promise<void> {
  const problems: string[] = [];
  for (const id of ids) {
    const problem = await release(id, baseUrl, fetchFn);
    if (problem) problems.push(problem);
  }
  if (problems.length > 0) {
    throw new Error(
      `${problems.length} of ${ids.length} sandboxes could not be switched back to standard mode (${problems.join(', ')}).`,
    );
  }
}

export function pickSandbox(pool: readonly string[], testId: string): string {
  if (pool.length === 0) throw new Error('The sandbox pool is empty.');
  let hash = 0;
  for (const char of testId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return pool[hash % pool.length] as string;
}
