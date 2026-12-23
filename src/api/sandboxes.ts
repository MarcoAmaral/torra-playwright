import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { components } from './schema.js';

export type SandboxDto = components['schemas']['SandboxDto'];

export const POOL_ENV = 'TORRA_POOL';

const SANDBOX_PATH = '/torra/api/sandbox';

async function failure(action: string, response: APIResponse): Promise<Error> {
  const body = (await response.json().catch(() => undefined)) as
    { error?: { code?: string } } | undefined;
  return new Error(
    `${action} failed with ${response.status()} (${body?.error?.code ?? 'no error code'})`,
  );
}

export async function createCleanSandbox(
  request: APIRequestContext,
  key: string,
): Promise<SandboxDto> {
  const created = await request.post(SANDBOX_PATH);
  if (created.status() === 429) {
    throw new Error(
      'Torra allows 10 new sandboxes an hour from one address; wait for the next hour.',
    );
  }
  if (!created.ok()) throw await failure('Creating a sandbox', created);
  const { id } = (await created.json()) as SandboxDto;

  const cleaned = await request.patch(SANDBOX_PATH, {
    headers: { 'X-Torra-Sandbox': id, 'X-Torra-Clean-Key': key },
    data: { mode: 'clean', release: 'v1.0' },
  });
  if (!cleaned.ok()) throw await failure('Switching the sandbox to clean mode', cleaned);
  return (await cleaned.json()) as SandboxDto;
}

export function pickSandbox(pool: readonly string[], testId: string): string {
  if (pool.length === 0) throw new Error('The sandbox pool is empty.');
  let hash = 0;
  for (const char of testId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return pool[hash % pool.length] as string;
}
