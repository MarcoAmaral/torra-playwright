import type { components } from '../../src/api/schema.js';
import { expect, test } from '../../src/fixtures.js';

type ReleasesDto = components['schemas']['ReleasesDto'];

test(
  'TC-TORRA-111 the releases list names a shipped latest release',
  { tag: ['@smoke', '@api', '@p0', '@automated', '@platform'] },
  async ({ api }) => {
    const response = await api.get('/torra/api/releases');
    const body = (await response.json()) as ReleasesDto;

    expect(response.status()).toBe(200);
    expect(body.releases.find((release) => release.id === body.latest)?.shipped).toBe(true);
    expect(body.releases.find((release) => release.id === 'v1.0')?.shipped).toBe(true);
  },
);
