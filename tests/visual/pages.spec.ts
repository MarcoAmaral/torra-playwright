import { coffees } from '../../src/catalogue.js';
import { ApiDocsPage } from '../../src/pages/ApiDocsPage.js';
import { CoffeePage } from '../../src/pages/CoffeePage.js';
import { ContactPage } from '../../src/pages/ContactPage.js';
import { HomePage } from '../../src/pages/HomePage.js';
import { NotFoundPage } from '../../src/pages/NotFoundPage.js';
import { ShopPage } from '../../src/pages/ShopPage.js';
import { expect, test } from '../../src/fixtures.js';

// The skip is the point: outside the container these cases must show as skipped, never passed.
// eslint-disable-next-line playwright/no-skipped-test
test.skip(
  process.env.TORRA_VISUAL !== '1',
  'Screenshots are compared only in the Playwright container in CI (TORRA_VISUAL=1).',
);

test(
  'TC-TORRA-240 the home page looks as approved',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@visual'] },
  async ({ page }) => {
    const home = new HomePage(page);
    await home.goto('/');
    await expect(home.featuredCards).toHaveCount(4);

    await expect(page).toHaveScreenshot('home.png', { mask: [home.hero] });
  },
);

test(
  'TC-TORRA-241 the shop looks as approved',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@visual'] },
  async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.goto('/shop');
    await expect(shop.cards).toHaveCount(coffees.length);

    await expect(page).toHaveScreenshot('shop.png');
  },
);

test(
  'TC-TORRA-242 a coffee page looks as approved',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@visual'] },
  async ({ page }) => {
    const coffee = new CoffeePage(page);
    await coffee.goto('/coffee/sul-de-minas');
    await expect(coffee.specs).toBeVisible();

    await expect(page).toHaveScreenshot('coffee.png');
  },
);

test(
  'TC-TORRA-243 the contact page looks as approved',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@visual'] },
  async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto('/contact');
    await expect(contact.heading).toBeVisible();

    await expect(page).toHaveScreenshot('contact.png');
  },
);

test(
  'TC-TORRA-244 the API docs look as approved',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@visual'] },
  async ({ page }) => {
    const docs = new ApiDocsPage(page);
    await docs.goto('/api-docs');
    await expect(docs.heading).toBeVisible();

    await expect(page).toHaveScreenshot('api-docs.png');
  },
);

test(
  'TC-TORRA-245 the not-found page looks as approved',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@visual'] },
  async ({ page }) => {
    const notFound = new NotFoundPage(page);
    await notFound.goto('/no-such-page');
    await expect(notFound.heading).toBeVisible();

    await expect(page).toHaveScreenshot('not-found.png');
  },
);
