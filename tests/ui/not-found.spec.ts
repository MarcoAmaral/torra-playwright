import { HomePage } from '../../src/pages/HomePage.js';
import { NotFoundPage } from '../../src/pages/NotFoundPage.js';
import { expect, test } from '../../src/fixtures.js';

test(
  'TC-TORRA-008 an unknown address shows the not-found page',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@shell'] },
  async ({ page }) => {
    const notFound = new NotFoundPage(page);

    await notFound.goto('/no-such-page');

    await expect(notFound.heading).toBeVisible();

    await notFound.goBackToShop();

    await expect(page).toHaveURL(/\/torra\/?$/);
    await expect(new HomePage(page).heading).toBeVisible();
  },
);
