import { ShopPage } from '../../src/pages/ShopPage.js';
import { expect, test } from '../../src/fixtures.js';

test(
  'TC-TORRA-030 the shop lists seven coffees',
  { tag: ['@smoke', '@e2e', '@p0', '@automated', '@shop'] },
  async ({ page }) => {
    const shop = new ShopPage(page);

    await shop.goto('/shop');

    await expect(shop.heading).toBeVisible();
    await expect(shop.cards).toHaveCount(7);
    await expect(shop.card('Sul de Minas')).toBeVisible();
    await expect(shop.card('Mogiana Dark')).toBeVisible();
  },
);
