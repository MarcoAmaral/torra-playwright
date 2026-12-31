import { coffees } from '../../src/catalogue.js';
import { CoffeePage } from '../../src/pages/CoffeePage.js';
import { NotFoundPage } from '../../src/pages/NotFoundPage.js';
import { ShopPage } from '../../src/pages/ShopPage.js';
import { expect, test } from '../../src/fixtures.js';

test(
  'TC-TORRA-050 the coffee page lists its specs',
  { tag: ['@regression', '@e2e', '@p1', '@automated', '@coffee'] },
  async ({ page }) => {
    const coffee = new CoffeePage(page);
    const specs: [string, string][] = [
      ['Farm', 'Sítio Água Limpa'],
      ['Region', 'Sul de Minas, MG'],
      ['Variety', 'Mundo Novo'],
      ['Process', 'Washed'],
      ['Roast', 'Light'],
      ['Tasting notes', 'Orange, Honey, Black tea'],
      ['Brew it as', 'Filter, Cold brew'],
      ['Score', '85 / 100'],
      ['Harvest', '2026'],
    ];

    await coffee.goto('/coffee/sul-de-minas');

    await expect(coffee.specs).toBeVisible();
    await expect(coffee.specTerms).toHaveText(specs.map(([label]) => label));
    await expect(coffee.specValues).toHaveText(specs.map(([, value]) => value));
  },
);

test(
  'TC-TORRA-051 the size picker changes the price',
  { tag: ['@regression', '@e2e', '@p1', '@automated', '@coffee'] },
  async ({ page }) => {
    const coffee = new CoffeePage(page);

    await coffee.goto('/coffee/sul-de-minas');

    await expect(coffee.size('250 g')).toBeChecked();
    await expect(coffee.price).toHaveText('$15.90');

    await coffee.chooseSize('1 kg');
    await expect(coffee.price).toHaveText('$56.50');

    await coffee.chooseSize('250 g');
    await expect(coffee.price).toHaveText('$15.90');
  },
);

for (const { id, name } of coffees) {
  test(
    `TC-TORRA-052 1 kg price matches the catalogue: ${id}`,
    { tag: ['@regression', '@e2e', '@p1', '@automated', '@coffee'] },
    async ({ page, api }) => {
      const coffee = new CoffeePage(page);
      const response = await api.get(`/torra/api/products/${id}`);
      expect(response.status(), `GET product ${name}`).toBe(200);
      const product = (await response.json()) as { prices: Record<string, number> };

      await coffee.goto(`/coffee/${id}`);
      await coffee.chooseSize('1 kg');

      await expect(coffee.price).toHaveText(`$${(product.prices['1kg']! / 100).toFixed(2)}`);
    },
  );
}

test(
  'TC-TORRA-053 a blend shows several farms',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@coffee'] },
  async ({ page }) => {
    const coffee = new CoffeePage(page);

    await coffee.goto('/coffee/espresso-blend');

    await expect(coffee.specTerms.first()).toHaveText('Farm');
    await expect(coffee.specValues.first()).toHaveText('Several farms');
  },
);

for (const { id, name } of coffees.filter(
  (c) => c.id === 'sao-paulo-catuai' || c.id === 'acai-blend',
)) {
  test(
    `TC-TORRA-054 accented names show as written: ${name}`,
    { tag: ['@regression', '@e2e', '@p2', '@automated', '@coffee'] },
    async ({ page }) => {
      const coffee = new CoffeePage(page);
      const shop = new ShopPage(page);

      await shop.goto('/shop');
      await expect(shop.card(name).getByRole('heading', { name, exact: true })).toBeVisible();

      await coffee.goto(`/coffee/${id}`);
      await expect(coffee.heading).toHaveText(name);
      await expect(page).toHaveTitle(`${name} · Torra`);
    },
  );
}

test(
  'TC-TORRA-055 the coffee page has the coffee title',
  { tag: ['@regression', '@e2e', '@p3', '@automated', '@coffee'] },
  async ({ page }) => {
    const coffee = new CoffeePage(page);

    await coffee.goto('/coffee/sul-de-minas');

    await expect(page).toHaveTitle('Sul de Minas · Torra');
  },
);

test(
  'TC-TORRA-056 the pouch image loads',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@coffee'] },
  async ({ page }) => {
    const coffee = new CoffeePage(page);

    await coffee.goto('/coffee/sul-de-minas');

    await expect(coffee.image).toBeVisible();
    await expect(coffee.image).toHaveAccessibleName('Sul de Minas, 250 g pouch');
    await expect
      .poll(() => coffee.image.evaluate((img) => (img as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
  },
);

const oddIds: [string, string][] = [
  ['NOPE', 'NOPE'],
  ['300 letters', 'a'.repeat(300)],
  ['an encoded accent', 'S%C3%A3o'],
];

for (const [description, id] of oddIds) {
  test(
    `TC-TORRA-057 odd coffee id shows the not-found page: ${description}`,
    { tag: ['@regression', '@e2e', '@p1', '@automated', '@coffee'] },
    async ({ page }) => {
      const notFound = new NotFoundPage(page);

      await notFound.goto(`/coffee/${id}`);

      await expect(notFound.heading).toBeVisible();
    },
  );
}

test(
  'TC-TORRA-058 All coffees goes back to the shop',
  { tag: ['@regression', '@e2e', '@p3', '@automated', '@coffee'] },
  async ({ page }) => {
    const coffee = new CoffeePage(page);
    const shop = new ShopPage(page);

    await coffee.goto('/coffee/sul-de-minas');
    await coffee.goBackToShop();

    await expect(page).toHaveURL(/\/torra\/shop$/);
    await expect(shop.cards).toHaveCount(coffees.length);
  },
);

test(
  'TC-TORRA-059 a sold-out coffee says so on its page',
  { tag: ['@regression', '@e2e', '@p2', '@automated', '@coffee'] },
  async ({ page }) => {
    const coffee = new CoffeePage(page);

    await coffee.goto('/coffee/sao-paulo-catuai');

    await expect(coffee.stock).toHaveText('Sold out');
  },
);
