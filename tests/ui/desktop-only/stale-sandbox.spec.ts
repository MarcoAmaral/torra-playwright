import { randomUUID } from 'node:crypto';
import { BASE_URL } from '../../../src/env.js';
import { ShopPage } from '../../../src/pages/ShopPage.js';
import { expect, test } from '../../../src/fixtures.js';

test.describe.configure({ retries: 0 });

test(
  'TC-TORRA-040 a stale sandbox cookie is replaced',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@shop'] },
  async ({ page, context }) => {
    const shop = new ShopPage(page);
    const created: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'POST' && new URL(request.url()).pathname === '/torra/api/sandbox') {
        created.push(request.url());
      }
    });
    await context.setExtraHTTPHeaders({});
    await context.addCookies([
      { name: 'torra_sandbox', value: randomUUID(), domain: new URL(BASE_URL).hostname, path: '/' },
    ]);

    await shop.goto('/shop');

    // The new sandbox starts on the latest release, whose shop may show its coffees a page at a time.
    await expect(shop.cards.first()).toBeVisible();
    expect(created).toHaveLength(1);
  },
);
