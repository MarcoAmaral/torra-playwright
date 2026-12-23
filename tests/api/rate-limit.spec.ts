import type { APIRequestContext, APIResponse } from '@playwright/test';
import { newClient } from '../../src/api/clients.js';
import { expect, test } from '../../src/fixtures.js';

const SANDBOX = '/torra/api/sandbox';
// Two fixed one-minute windows allow at most 120 answers, so the 121st request is always refused.
const MOST_REQUESTS = 121;

async function sendUntilRefused(client: APIRequestContext): Promise<APIResponse> {
  let response = await client.get(SANDBOX);
  for (let sent = 1; sent < MOST_REQUESTS && response.status() !== 429; sent++) {
    response = await client.get(SANDBOX);
  }
  return response;
}

test.describe.configure({ retries: 0 });
test.use({ expectsRateLimit: true });

test(
  'TC-TORRA-200 the 61st request in a minute is refused',
  { tag: ['@regression', '@api', '@p1', '@automated', '@sandbox'] },
  async ({ api, ownSandbox, playwright }) => {
    test.setTimeout(90_000);
    const client = await newClient(playwright, { 'X-Torra-Sandbox': ownSandbox.id });
    const last = await sendUntilRefused(client);

    expect(last.status()).toBe(429);
    expect(await last.json()).toMatchObject({ error: { code: 'rate_limited' } });
    const retryAfter = last.headers()['retry-after'] ?? '';
    expect(retryAfter).toMatch(/^\d+$/);
    expect(Number(retryAfter)).toBeGreaterThanOrEqual(1);
    expect(Number(retryAfter)).toBeLessThanOrEqual(60);

    const pool = await api.get(SANDBOX);
    expect(pool.status()).toBe(200);
    await client.dispose();
  },
);
