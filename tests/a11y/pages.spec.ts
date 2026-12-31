import { coffees } from '../../src/catalogue.js';
import { axeViolations } from '../../src/a11y/axe.js';
import { ApiDocsPage } from '../../src/pages/ApiDocsPage.js';
import { CoffeePage } from '../../src/pages/CoffeePage.js';
import { ContactPage } from '../../src/pages/ContactPage.js';
import { HomePage } from '../../src/pages/HomePage.js';
import { NotFoundPage } from '../../src/pages/NotFoundPage.js';
import { ShellPage } from '../../src/pages/ShellPage.js';
import { ShopPage } from '../../src/pages/ShopPage.js';
import { expect, test } from '../../src/fixtures.js';

test(
  'TC-TORRA-210 the home page has no axe violations',
  { tag: ['@regression', '@e2e', '@p1', '@automated', '@a11y'] },
  async ({ page }) => {
    const home = new HomePage(page);
    await home.goto('/');
    await expect(home.featuredCards).toHaveCount(4);

    expect(await axeViolations(page)).toEqual([]);
  },
);

test(
  'TC-TORRA-211 the shop has no axe violations',
  { tag: ['@regression', '@e2e', '@p1', '@automated', '@a11y'] },
  async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.goto('/shop');
    await expect(shop.cards).toHaveCount(coffees.length);

    expect(await axeViolations(page)).toEqual([]);
  },
);

test(
  'TC-TORRA-212 a coffee page has no axe violations',
  { tag: ['@regression', '@e2e', '@p1', '@automated', '@a11y'] },
  async ({ page }) => {
    const coffee = new CoffeePage(page);
    await coffee.goto('/coffee/sul-de-minas');
    await expect(coffee.specs).toBeVisible();

    expect(await axeViolations(page)).toEqual([]);
  },
);

test(
  'TC-TORRA-213 the contact page has no axe violations',
  { tag: ['@regression', '@e2e', '@p1', '@automated', '@a11y'] },
  async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto('/contact');
    await expect(contact.heading).toBeVisible();

    expect(await axeViolations(page)).toEqual([]);
  },
);

test(
  'TC-TORRA-214 the contact page with errors shown has no axe violations',
  { tag: ['@regression', '@e2e', '@p1', '@automated', '@a11y'] },
  async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto('/contact');
    await contact.send();
    await expect(contact.error('Name')).toBeVisible();

    expect(await axeViolations(page)).toEqual([]);
  },
);

test(
  'TC-TORRA-215 the API docs have no axe violations',
  { tag: ['@regression', '@e2e', '@p1', '@automated', '@a11y'] },
  async ({ page }) => {
    const docs = new ApiDocsPage(page);
    await docs.goto('/api-docs');
    await expect(docs.heading).toBeVisible();

    expect(await axeViolations(page)).toEqual([]);
  },
);

test(
  'TC-TORRA-216 the not-found page has no axe violations',
  { tag: ['@regression', '@e2e', '@p1', '@automated', '@a11y'] },
  async ({ page }) => {
    const notFound = new NotFoundPage(page);
    await notFound.goto('/no-such-page');
    await expect(notFound.heading).toBeVisible();

    expect(await axeViolations(page)).toEqual([]);
  },
);

test(
  'TC-TORRA-217 the reset dialog open has no axe violations',
  { tag: ['@regression', '@e2e', '@p1', '@automated', '@a11y'] },
  async ({ page }) => {
    const shell = new ShellPage(page);
    await shell.goto('/');
    const dialog = await shell.openReset();
    await expect(dialog.dialog).toBeVisible();

    expect(await axeViolations(page)).toEqual([]);
  },
);
