import type { components } from '../../src/api/schema.js';
import { expectSchema } from '../../src/api/schema-check.js';
import { expect, test } from '../../src/fixtures.js';

type ReleasesDto = components['schemas']['ReleasesDto'];

test(
  'TC-TORRA-111 the releases list names a shipped latest release',
  { tag: ['@smoke', '@api', '@p0', '@automated', '@platform'] },
  async ({ api }) => {
    const response = await api.get('/torra/api/releases');
    const body = (await response.json()) as ReleasesDto;

    expect(response.status()).toBe(200);
    expectSchema(body, 'ReleasesDto');
    expect(body.releases.find((release) => release.id === body.latest)?.shipped).toBe(true);
  },
);

test(
  'TC-TORRA-112 v1.0 is shipped',
  { tag: ['@regression', '@api', '@p1', '@automated', '@platform'] },
  async ({ api }) => {
    const response = await api.get('/torra/api/releases');
    const body = (await response.json()) as ReleasesDto;

    expect(response.status()).toBe(200);
    expect(body.releases).toContainEqual(expect.objectContaining({ id: 'v1.0', shipped: true }));
  },
);
