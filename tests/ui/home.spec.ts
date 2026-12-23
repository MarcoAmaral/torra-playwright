import { HomePage } from '../../src/pages/HomePage.js';
import { expect, test } from '../../src/fixtures.js';

test(
  'TC-TORRA-020 the home page leads to the shop',
  { tag: ['@smoke', '@e2e', '@p1', '@automated', '@home'] },
  async ({ page }) => {
    const home = new HomePage(page);

    await home.goto('/');

    await expect(home.heading).toBeVisible();

    await home.openShop();

    await expect(page).toHaveURL(/\/torra\/shop$/);
  },
);

test(
  'TC-TORRA-021 the home page features four coffees',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@home'] },
  async ({ page }) => {
    const home = new HomePage(page);

    await home.goto('/');

    await expect(home.featured).toBeVisible();
    await expect(home.featuredCards).toHaveCount(4);
  },
);

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test(
    'TC-TORRA-022 with reduced motion the hero shows the pouch image',
    { tag: ['@regression', '@e2e', '@p2', '@automated', '@home'] },
    async ({ page }) => {
      const home = new HomePage(page);
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });

      await home.goto('/');

      await expect(home.hero).toBeVisible();
      expect(errors, 'console errors').toEqual([]);
    },
  );
});

test(
  'TC-TORRA-023 the home page has the shop title',
  { tag: ['@regression', '@e2e', '@p3', '@automated', '@home'] },
  async ({ page }) => {
    const home = new HomePage(page);

    await home.goto('/');

    await expect(page).toHaveTitle('Torra · a practice coffee shop for testers');
  },
);
