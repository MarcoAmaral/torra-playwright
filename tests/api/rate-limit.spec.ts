import type { APIRequestContext, APIResponse } from '@playwright/test';
import { newClient } from '../../src/api/clients.js';
import { recordResponses } from '../../src/guards/rate-limit.js';
import { expect, test } from '../../src/fixtures.js';

const SANDBOX = '/torra/api/sandbox';
// One fixed one-minute window holds about 90 requests at this pace, so a 61st request inside one
// window is always reached well before the cap.
const MOST_REQUESTS = 160;
const PACE_MS = 650;

// Client-side rate control, not a wait for app state: about 1.5 requests a second keeps this burst
// under the hosting platform's bot protection, which challenges faster bursts before they reach Torra.
const pace = () => new Promise<void>((resolve) => setTimeout(resolve, PACE_MS));

async function sendUntilNotOk(client: APIRequestContext): Promise<APIResponse> {
  let response = await client.get(SANDBOX);
  for (let sent = 1; sent < MOST_REQUESTS && response.status() === 200; sent++) {
    await pace();
    response = await client.get(SANDBOX);
  }
  return response;
}

test.describe.configure({ retries: 0 });
test.use({ expectsRateLimit: true });

test.fixme(
  'TC-TORRA-200 the 61st request in a minute is refused',
  {
    tag: ['@regression', '@api', '@p1', '@deferred', '@sandbox', '@slow'],
    annotation: {
      type: 'fixme',
      description:
        "Deferred: the hosting platform's bot protection challenges this many requests from one address before the shop's own limit is reached; needs an environment without it.",
    },
  },
  async ({ api, apiResponses, ownSandbox, playwright }) => {
    test.setTimeout(150_000);
    const client = recordResponses(
      await newClient(playwright, { 'X-Torra-Sandbox': ownSandbox.id }),
      apiResponses,
    );
    try {
      const last = await sendUntilNotOk(client);

      expect(last.status()).toBe(429);
      expect(await last.json()).toMatchObject({ error: { code: 'rate_limited' } });
      const retryAfter = last.headers()['retry-after'] ?? '';
      expect(retryAfter).toMatch(/^\d+$/);
      expect(Number(retryAfter)).toBeGreaterThanOrEqual(1);
      expect(Number(retryAfter)).toBeLessThanOrEqual(60);

      const pool = await api.get(SANDBOX);
      expect(pool.status()).toBe(200);
    } finally {
      await client.dispose();
    }
  },
);
