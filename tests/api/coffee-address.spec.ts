import { expect, test } from '../../src/fixtures.js';

test(
  'TC-TORRA-060 a null byte in a coffee address is refused, never a server error',
  { tag: ['@regression', '@api', '@p2', '@automated', '@coffee'] },
  async ({ api }) => {
    const response = await api.get('/torra/coffee/%00');

    expect(response.status()).toBe(400);
  },
);
