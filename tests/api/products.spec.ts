import { coffees } from '../../src/catalogue.js';
import type { components } from '../../src/api/schema.js';
import { expectSchema } from '../../src/api/schema-check.js';
import { expect, test } from '../../src/fixtures.js';

type ProductDto = components['schemas']['ProductDto'];
type ProductListDto = components['schemas']['ProductListDto'];

const ids = (list: ProductListDto) => list.products.map((product) => product.id).sort();

test(
  'TC-TORRA-140 the catalogue lists seven coffees',
  { tag: ['@smoke', '@api', '@p0', '@automated', '@products'] },
  async ({ api }) => {
    const response = await api.get('/torra/api/products');
    const body = (await response.json()) as ProductListDto;

    expect(response.status()).toBe(200);
    expectSchema(body, 'ProductListDto');
    expect(ids(body)).toEqual(coffees.map((coffee) => coffee.id).sort());
  },
);

const roasts = [...new Set(coffees.map((coffee) => coffee.roast))];
const origins = [...new Set(coffees.map((coffee) => coffee.origin))];
const brewMethods = [...new Set(coffees.flatMap((coffee) => coffee.brewMethods))];

for (const roast of roasts) {
  test(
    `TC-TORRA-141 roast filter: ${roast}`,
    { tag: ['@regression', '@api', '@p1', '@automated', '@products'] },
    async ({ api }) => {
      const response = await api.get('/torra/api/products', { params: { roast } });
      const body = (await response.json()) as ProductListDto;

      expect(response.status()).toBe(200);
      expectSchema(body, 'ProductListDto');
      expect(ids(body)).toEqual(
        coffees
          .filter((coffee) => coffee.roast === roast)
          .map((coffee) => coffee.id)
          .sort(),
      );
    },
  );
}

for (const origin of origins) {
  test(
    `TC-TORRA-142 origin filter: ${origin}`,
    { tag: ['@regression', '@api', '@p1', '@automated', '@products'] },
    async ({ api }) => {
      const response = await api.get('/torra/api/products', { params: { origin } });
      const body = (await response.json()) as ProductListDto;

      expect(response.status()).toBe(200);
      expectSchema(body, 'ProductListDto');
      expect(ids(body)).toEqual(
        coffees
          .filter((coffee) => coffee.origin === origin)
          .map((coffee) => coffee.id)
          .sort(),
      );
    },
  );
}

for (const brewMethod of brewMethods) {
  test(
    `TC-TORRA-143 brew-method filter: ${brewMethod}`,
    { tag: ['@regression', '@api', '@p1', '@automated', '@products'] },
    async ({ api }) => {
      const response = await api.get('/torra/api/products', { params: { brewMethod } });
      const body = (await response.json()) as ProductListDto;

      expect(response.status()).toBe(200);
      expectSchema(body, 'ProductListDto');
      expect(body.products.length).toBeGreaterThan(0);
      for (const product of body.products) {
        expect(product.brewMethods, product.id).toContain(brewMethod);
      }
      expect(ids(body)).toEqual(
        coffees
          .filter((coffee) => coffee.brewMethods.includes(brewMethod))
          .map((coffee) => coffee.id)
          .sort(),
      );
    },
  );
}

const unknownFilters = [
  { name: 'roast', value: 'burnt' },
  { name: 'origin', value: 'Bahia' },
  { name: 'brewMethod', value: 'aeropress' },
];

for (const { name, value } of unknownFilters) {
  test(
    `TC-TORRA-144 unknown filter value: ${name}=${value}`,
    { tag: ['@regression', '@api', '@p2', '@automated', '@products'] },
    async ({ api }) => {
      const response = await api.get('/torra/api/products', { params: { [name]: value } });
      const body = (await response.json()) as { error: { code: string } };

      expect(response.status()).toBe(400);
      expect(body.error.code).toEqual(expect.any(String));
      expect(body.error.code).not.toBe('');
    },
  );
}

test(
  'TC-TORRA-145 a coffee by id',
  { tag: ['@regression', '@api', '@p1', '@automated', '@products'] },
  async ({ api }) => {
    const response = await api.get('/torra/api/products/sul-de-minas');
    const body = (await response.json()) as ProductDto;

    expect(response.status()).toBe(200);
    expectSchema(body, 'ProductDto');
    expect(body).toMatchObject({
      id: 'sul-de-minas',
      name: 'Sul de Minas',
      origin: 'Minas Gerais',
      region: 'Sul de Minas, MG',
      farm: 'Sítio Água Limpa',
      variety: 'Mundo Novo',
      process: 'Washed',
      roast: 'light',
      notes: ['Orange', 'Honey', 'Black tea'],
      brewMethods: ['filter', 'cold-brew'],
      score: 85,
      harvest: 2026,
      prices: { '250g': 1590, '1kg': 5650 },
      stock: 25,
      image: 'prod-sul-de-minas.svg',
    });
  },
);

const notFoundIds = [
  { label: 'NOPE', id: 'NOPE' },
  { label: '300 x a', id: 'a'.repeat(300) },
  { label: 'S%C3%A3o', id: 'S%C3%A3o' },
];

for (const { label, id } of notFoundIds) {
  test(
    `TC-TORRA-146 odd id: ${label}`,
    { tag: ['@regression', '@api', '@p1', '@automated', '@products'] },
    async ({ api }) => {
      const response = await api.get(`/torra/api/products/${id}`);
      const body = (await response.json()) as { error: { code: string } };

      expect(response.status()).toBe(404);
      expect(body.error.code).toBe('not_found');
    },
  );
}

// The hosting platform refuses a null byte in the address before the app runs (see TC-TORRA-060),
// so this one input is answered 400 by the platform rather than 404 not_found by the API.
test(
  'TC-TORRA-146 odd id: %00',
  { tag: ['@regression', '@api', '@p1', '@automated', '@products'] },
  async ({ api }) => {
    const response = await api.get('/torra/api/products/%00');

    expect(response.status()).toBe(400);
  },
);

for (const coffee of coffees) {
  test(
    `TC-TORRA-147 image served: ${coffee.id}`,
    { tag: ['@regression', '@api', '@p2', '@automated', '@products'] },
    async ({ api }) => {
      const response = await api.get(`/torra/img/prod-${coffee.id}.svg`);

      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('image/svg+xml');
    },
  );
}
