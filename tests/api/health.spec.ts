import { expect, test } from '../../src/fixtures.js';

test(
  'TC-TORRA-110 the health endpoint reports ok',
  { tag: ['@smoke', '@api', '@p0', '@automated', '@platform'] },
  async ({ api }) => {
    const response = await api.get('/torra/api/health');

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok' });
  },
);
