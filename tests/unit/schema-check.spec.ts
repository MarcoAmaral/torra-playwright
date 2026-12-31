import { expect, test } from '@playwright/test';
import { expectSchema } from '../../src/api/schema-check.js';

const sulDeMinas = {
  id: 'sul-de-minas',
  name: 'Sul de Minas',
  origin: 'Minas Gerais',
  region: 'Sul de Minas, MG',
  farm: 'Sítio Água Limpa',
  variety: 'Mundo Novo',
  process: 'Washed',
  processType: 'washed',
  roast: 'light',
  notes: ['Orange', 'Honey', 'Black tea'],
  brewMethods: ['filter', 'cold-brew'],
  score: 85,
  harvest: 2026,
  description: 'A bright, sweet light roast.',
  prices: { '250g': 1590, '1kg': 5650 },
  dealPrices: null,
  stock: 25,
  image: 'prod-sul-de-minas.svg',
};

test(
  'expectSchema accepts a product from the catalogue',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    expect(() => expectSchema(sulDeMinas, 'ProductDto')).not.toThrow();
  },
);

test(
  'expectSchema accepts a blend with a null farm',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    expect(() => expectSchema({ ...sulDeMinas, farm: null }, 'ProductDto')).not.toThrow();
  },
);

test(
  'expectSchema rejects a product without prices and names the field',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const withoutPrices: Partial<typeof sulDeMinas> = { ...sulDeMinas };
    delete withoutPrices.prices;
    expect(() => expectSchema(withoutPrices, 'ProductDto')).toThrow(/prices/);
  },
);

test(
  'expectSchema rejects a roast outside the enum',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    expect(() => expectSchema({ ...sulDeMinas, roast: 'burnt' }, 'ProductDto')).toThrow(
      /Response does not match ProductDto: \/roast/,
    );
  },
);

test('expectSchema checks formats', { tag: ['@regression', '@unit', '@p1', '@automated'] }, () => {
  const sandbox = { id: 'x', release: 'v1.0', mode: 'standard', createdAt: '2026-12-23T10:00:00Z' };
  expect(() => expectSchema(sandbox, 'SandboxDto')).toThrow(/uuid/);
});
