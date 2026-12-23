import { request as playwrightRequest } from '@playwright/test';
import { POOL_ENV, createCleanSandbox } from './api/sandboxes.js';
import { BASE_URL, requireCleanKey } from './env.js';

const POOL_SIZE = 3;

export default async function globalSetup(): Promise<void> {
  if (process.env.TORRA_SKIP_POOL === '1') return;

  const key = requireCleanKey();
  const request = await playwrightRequest.newContext({ baseURL: BASE_URL });
  try {
    const ids: string[] = [];
    for (let i = 0; i < POOL_SIZE; i++) ids.push((await createCleanSandbox(request, key)).id);
    process.env[POOL_ENV] = ids.join(',');
  } finally {
    await request.dispose();
  }
}
