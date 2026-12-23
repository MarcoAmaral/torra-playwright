import { expect, test as base, type APIRequestContext } from '@playwright/test';
import { POOL_ENV, createCleanSandbox, pickSandbox, type SandboxDto } from './api/sandboxes.js';
import { BASE_URL, requireCleanKey } from './env.js';

interface Fixtures {
  sandbox: string;
  api: APIRequestContext;
  ownSandbox: SandboxDto;
  csp: void;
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

  api: async ({ playwright, sandbox }, use) => {
    const api = await playwright.request.newContext({
      baseURL: BASE_URL,
      extraHTTPHeaders: { 'x-torra-sandbox': sandbox },
    });
    await use(api);
    await api.dispose();
  },

  ownSandbox: async ({ playwright }, use) => {
    const request = await playwright.request.newContext({ baseURL: BASE_URL });
    try {
      await use(await createCleanSandbox(request, requireCleanKey()));
    } finally {
      await request.dispose();
    }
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
});

export { expect };
