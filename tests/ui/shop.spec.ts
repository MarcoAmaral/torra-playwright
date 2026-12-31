import { coffees, coffeesWhere } from '../../src/catalogue.js';
import { CoffeePage } from '../../src/pages/CoffeePage.js';
import { ShopPage } from '../../src/pages/ShopPage.js';
import { expect, test } from '../../src/fixtures.js';

const darkRoasts = coffeesWhere((coffee) => coffee.roast === 'dark');

test(
  'TC-TORRA-030 the shop lists 24 coffees',
  { tag: ['@smoke', '@e2e', '@p0', '@automated', '@shop'] },
  async ({ page }) => {
    const shop = new ShopPage(page);

    await shop.goto('/shop');

    await expect(shop.heading).toBeVisible();
    await expect(shop.cards).toHaveCount(coffees.length);
    await expect(shop.card('Sul de Minas')).toBeVisible();
    await expect(shop.card('Mogiana Dark')).toBeVisible();
  },
);

const countText = (n: number) => (n === 1 ? '1 coffee' : `${n} coffees`);

const roastLabels: Record<string, string> = {
  light: 'Light',
  medium: 'Medium',
  'medium-dark': 'Medium-dark',
  dark: 'Dark',
};
const brewLabels: Record<string, string> = {
  espresso: 'Espresso',
  filter: 'Filter',
  'french-press': 'French press',
  moka: 'Moka pot',
  'cold-brew': 'Cold brew',
};

for (const [value, label] of Object.entries(roastLabels)) {
  test(
    `TC-TORRA-031 roast filter: ${value}`,
    { tag: ['@regression', '@e2e', '@p1', '@automated', '@shop'] },
    async ({ page }) => {
      const shop = new ShopPage(page);
      const expected = coffeesWhere((coffee) => coffee.roast === value);

      await shop.goto('/shop');
      await expect(shop.cards).toHaveCount(coffees.length);
      await shop.choose('Roast', label);

      await expect(shop.cards).toHaveCount(expected.length);
      for (const name of expected) await expect(shop.card(name)).toBeVisible();
      await expect(shop.count).toHaveText(countText(expected.length));
      await expect(page).toHaveURL((url) => url.searchParams.get('roast') === value);
    },
  );
}

for (const origin of ['Minas Gerais', 'São Paulo', 'Blend'] as const) {
  test(
    `TC-TORRA-032 origin filter: ${origin}`,
    { tag: ['@regression', '@e2e', '@p1', '@automated', '@shop'] },
    async ({ page }) => {
      const shop = new ShopPage(page);
      const expected = coffeesWhere((coffee) => coffee.origin === origin);

      await shop.goto('/shop');
      await expect(shop.cards).toHaveCount(coffees.length);
      await shop.choose('Origin', origin);

      await expect(shop.cards).toHaveCount(expected.length);
      for (const name of expected) await expect(shop.card(name)).toBeVisible();
      await expect(shop.count).toHaveText(countText(expected.length));
      await expect(page).toHaveURL((url) => url.searchParams.get('origin') === origin);
    },
  );
}

for (const [value, label] of Object.entries(brewLabels)) {
  test(
    `TC-TORRA-033 brew-method filter: ${value}`,
    { tag: ['@regression', '@e2e', '@p1', '@automated', '@shop'] },
    async ({ page }) => {
      const shop = new ShopPage(page);
      const expected = coffeesWhere((coffee) => coffee.brewMethods.includes(value));

      await shop.goto('/shop');
      await expect(shop.cards).toHaveCount(coffees.length);
      await shop.choose('Brew method', label);

      await expect(shop.cards).toHaveCount(expected.length);
      for (const name of expected) await expect(shop.card(name)).toBeVisible();
      await expect(shop.count).toHaveText(countText(expected.length));
      await expect(page).toHaveURL((url) => url.searchParams.get('brewMethod') === value);
    },
  );
}

test(
  'TC-TORRA-034 a filter in the URL applies on load',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@shop'] },
  async ({ page }) => {
    const shop = new ShopPage(page);

    await shop.goto('/shop?roast=dark');

    await expect(shop.cards).toHaveCount(darkRoasts.length);
    await expect(shop.card('Mogiana Dark')).toBeVisible();
    await expect(shop.option('Roast', 'Dark')).toHaveAttribute('aria-pressed', 'true');
  },
);

test(
  'TC-TORRA-035 filters with no match say so',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@shop'] },
  async ({ page }) => {
    const shop = new ShopPage(page);

    await shop.goto('/shop?roast=light&origin=São Paulo');

    await expect(shop.empty).toBeVisible();
    await expect(shop.cards).toHaveCount(0);
  },
);

test(
  'TC-TORRA-036 All clears a filter',
  { tag: ['@regression', '@e2e', '@p3', '@automated', '@shop'] },
  async ({ page }) => {
    const shop = new ShopPage(page);

    await shop.goto('/shop?roast=dark');
    await expect(shop.cards).toHaveCount(darkRoasts.length);
    await shop.choose('Roast', 'All');

    await expect(shop.cards).toHaveCount(coffees.length);
    await expect(page).toHaveURL((url) => !url.searchParams.has('roast'));
  },
);

test(
  'TC-TORRA-037 stock labels around the low-stock limit',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@shop'] },
  async ({ page }) => {
    const shop = new ShopPage(page);

    await shop.goto('/shop');

    await expect(shop.stock('Mogiana Dark')).toHaveText('Only 3 left');
    await expect(shop.stock('Espresso Blend')).toHaveText('Only 2 left');
    await expect(shop.stock('Swiss Water Decaf')).toHaveText('Only 1 left');
    await expect(shop.stock('São Paulo Catuaí')).toHaveText('Sold out');
    await expect(shop.stock('Açaí Blend')).not.toHaveText(/Only \d+ left|Sold out/);
    await expect(shop.stock('Cerrado Mineiro')).not.toHaveText(/Only \d+ left|Sold out/);
  },
);

test(
  'TC-TORRA-038 a card leads to its coffee',
  { tag: ['@smoke', '@e2e', '@p1', '@automated', '@shop'] },
  async ({ page }) => {
    const shop = new ShopPage(page);
    const coffee = new CoffeePage(page);

    await shop.goto('/shop');
    await shop.openCoffee('Sul de Minas');

    await expect(page).toHaveURL(/\/torra\/coffee\/sul-de-minas$/);
    await expect(coffee.heading).toHaveText('Sul de Minas');
  },
);

test(
  'TC-TORRA-039 a card shows notes and the 250 g price',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@shop'] },
  async ({ page }) => {
    const shop = new ShopPage(page);

    await shop.goto('/shop');

    await expect(shop.card('Sul de Minas')).toContainText('Orange');
    await expect(shop.card('Sul de Minas')).toContainText('$15.90');
  },
);
