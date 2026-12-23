import type { components } from '../../src/api/schema.js';
import { expect, test } from '../../src/fixtures.js';

type SandboxDto = components['schemas']['SandboxDto'];

test(
  'TC-TORRA-120 a pool sandbox is clean and on v1.0',
  { tag: ['@smoke', '@api', '@p0', '@automated', '@sandbox'] },
  async ({ api }) => {
    const response = await api.get('/torra/api/sandbox');
    const body = (await response.json()) as SandboxDto;

    expect(response.status()).toBe(200);
    expect(body).toMatchObject({ mode: 'clean', release: 'v1.0' });
  },
);

test(
  'TC-TORRA-121 changing the mode without the clean key is refused',
  { tag: ['@smoke', '@api', '@p0', '@automated', '@sandbox'] },
  async ({ api, ownSandbox }) => {
    const response = await api.patch('/torra/api/sandbox', {
      headers: { 'X-Torra-Sandbox': ownSandbox.id },
      data: { mode: 'clean' },
    });

    expect(response.status()).toBe(403);
    expect(await response.json()).toMatchObject({ error: { code: 'clean_key_required' } });
  },
);
