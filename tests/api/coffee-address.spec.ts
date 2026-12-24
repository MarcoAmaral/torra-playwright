import { expect, test } from '../../src/fixtures.js';

test(
  'TC-TORRA-060 a null byte in a coffee address is answered 400',
  { tag: ['@regression', '@api', '@p2', '@automated', '@coffee'] },
  async ({ api }) => {
    const response = await api.get('/torra/coffee/%00');

    expect(response.status()).toBe(400);
  },
);
