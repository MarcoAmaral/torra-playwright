import { expect, test as base, type APIRequestContext } from '@playwright/test';
import {
  POOL_ENV,
  createCleanSandbox,
  pickSandbox,
  releaseSandbox,
  type SandboxDto,
} from './api/sandboxes.js';
import { BASE_URL, requireCleanKey } from './env.js';
import { releaseOrMark } from './release-marker.js';
import {
  challengeProblem,
  checkNoRetry,
  rateLimitProblem,
  recordResponses,
  type SeenResponse,
} from './guards/rate-limit.js';

interface Fixtures {
  sandbox: string;
  api: APIRequestContext;
  ownSandbox: SandboxDto;
  newClient: (headers?: Record<string, string>) => Promise<APIRequestContext>;
  csp: void;
  rateLimit: void;
  apiResponses: SeenResponse[];
  expectsRateLimit: boolean;
}

export const test = base.extend<Fixtures>({
  sandbox: [
    async ({ context }, use, testInfo) => {
      const pool = (process.env[POOL_ENV] ?? '').split(',').filter(Boolean);
      const id = pickSandbox(pool, testInfo.testId);
      await context.setExtraHTTPHeaders({ 'X-Torra-Sandbox': id });
      await use(id);
    },
    { auto: true },
  ],

  // eslint-disable-next-line no-empty-pattern
  apiResponses: async ({}, use) => {
    await use([]);
  },

  expectsRateLimit: [false, { option: true }],

  api: async ({ playwright, sandbox, apiResponses }, use) => {
    const api = await playwright.request.newContext({
      baseURL: BASE_URL,
      extraHTTPHeaders: { 'x-torra-sandbox': sandbox },
    });
    await use(recordResponses(api, apiResponses));
    await api.dispose();
  },

  // Request contexts that send only the headers given, so no pool sandbox leaks into them. Every
  // response is recorded for the rateLimit guard, and the contexts are disposed after the test.
  newClient: async ({ playwright, apiResponses }, use) => {
    const clients: APIRequestContext[] = [];
    await use(async (headers = {}) => {
      const client = await playwright.request.newContext({
        baseURL: BASE_URL,
        extraHTTPHeaders: headers,
      });
      clients.push(client);
      return recordResponses(client, apiResponses);
    });
    await Promise.all(clients.map((client) => client.dispose()));
  },

  // eslint-disable-next-line no-empty-pattern
  ownSandbox: async ({}, use, testInfo) => {
    checkNoRetry(testInfo.retry);
    const sandbox = await createCleanSandbox(requireCleanKey());
    await use(sandbox);
    await releaseOrMark([sandbox.id], () => releaseSandbox(sandbox.id));
  },

  csp: [
    async ({ page }, use) => {
      const violations: string[] = [];
      page.on('console', (message) => {
        if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
      });
      await use();
      expect(violations, 'Content Security Policy violations in the console').toEqual([]);
    },
    { auto: true },
  ],

  rateLimit: [
    async ({ page, apiResponses, expectsRateLimit }, use) => {
      const seen: SeenResponse[] = [];
      page.on('response', (response) => {
        seen.push({
          method: response.request().method(),
          url: response.url(),
          status: response.status(),
          mitigated: response.headers()['x-vercel-mitigated'],
        });
      });
      await use();
      const all = [...seen, ...apiResponses];
      expect(challengeProblem(all)).toBeUndefined();
      expect(expectsRateLimit ? undefined : rateLimitProblem(all)).toBeUndefined();
    },
    { auto: true },
  ],
});

export { expect };
