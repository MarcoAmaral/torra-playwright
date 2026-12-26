import { coffees } from '../../src/catalogue.js';
import { ShellPage } from '../../src/pages/ShellPage.js';
import { ShopPage } from '../../src/pages/ShopPage.js';
import { expect, test } from '../../src/fixtures.js';

const RESET_PATH = '/torra/api/sandbox/reset';

test(
  'TC-TORRA-006 closing the reset dialog sends nothing',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@shell'] },
  async ({ page }) => {
    const shell = new ShellPage(page);
    const resets: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().includes(RESET_PATH)) {
        resets.push(request.url());
      }
    });
    await shell.goto('/');

    const dialog = await shell.openReset();
    await expect(dialog.dialog).toBeVisible();
    await dialog.cancel();
    await expect(dialog.dialog).toBeHidden();

    await shell.openReset();
    await expect(dialog.dialog).toBeVisible();
    await dialog.pressEscape();
    await expect(dialog.dialog).toBeHidden();

    expect(resets).toEqual([]);
  },
);

test(
  'TC-TORRA-007 reset sends one request and says so',
  { tag: ['@regression', '@e2e', '@p1', '@automated', '@shell'] },
  async ({ page }) => {
    const shell = new ShellPage(page);
    const shop = new ShopPage(page);
    const resets: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().includes(RESET_PATH)) {
        resets.push(request.url());
      }
    });
    await shell.goto('/');
    const dialog = await shell.openReset();

    const response = page.waitForResponse(
      (r) => r.request().method() === 'POST' && r.url().includes(RESET_PATH),
    );
    await dialog.confirm();
    await response;

    expect(resets).toHaveLength(1);
    await expect(dialog.dialog).toBeHidden();
    await expect(dialog.status).toHaveText('Practice data reset.');

    await shop.goto('/shop');

    await expect(shop.cards).toHaveCount(coffees.length);
  },
);
