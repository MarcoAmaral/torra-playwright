import { coffees } from '../../src/catalogue.js';
import { newClient } from '../../src/api/clients.js';
import type { components } from '../../src/api/schema.js';
import { expectSchema } from '../../src/api/schema-check.js';
import { makeClean, releaseSandbox } from '../../src/api/sandboxes.js';
import { requireCleanKey } from '../../src/env.js';
import { expect, test } from '../../src/fixtures.js';

type SandboxDto = components['schemas']['SandboxDto'];
type ProductListDto = components['schemas']['ProductListDto'];

const SANDBOX = '/torra/api/sandbox';

async function releaseIfCreated(id: string | undefined): Promise<void> {
  if (id) await releaseSandbox(id);
}

test.describe.configure({ retries: 0 });

test(
  'TC-TORRA-121 changing the mode without the clean key is refused',
  { tag: ['@smoke', '@api', '@p0', '@automated', '@sandbox'] },
  async ({ api, ownSandbox }) => {
    const response = await api.patch(SANDBOX, {
      headers: { 'X-Torra-Sandbox': ownSandbox.id },
      data: { mode: 'clean' },
    });

    expect(response.status()).toBe(403);
    expect(await response.json()).toMatchObject({ error: { code: 'clean_key_required' } });
  },
);

test(
  'TC-TORRA-123 a sandbox through its lifecycle',
  { tag: ['@regression', '@api', '@p1', '@automated', '@sandbox'] },
  async ({ playwright }) => {
    const key = requireCleanKey();
    const anonymous = await newClient(playwright);
    let id: string | undefined;
    try {
      const created = await anonymous.post(SANDBOX);
      const sandbox = (await created.json()) as SandboxDto;
      id = sandbox.id;
      expect(created.status()).toBe(201);
      expect(sandbox).toMatchObject({ mode: 'standard', release: 'v1.0' });

      const own = await newClient(playwright, { 'X-Torra-Sandbox': id });
      try {
        const refused = await own.patch(SANDBOX, { data: { mode: 'clean' } });
        expect(refused.status()).toBe(403);
        expect(await refused.json()).toMatchObject({ error: { code: 'clean_key_required' } });

        expect(await makeClean(id, key)).toMatchObject({ mode: 'clean' });

        const release = await own.patch(SANDBOX, { data: { release: 'v1.0' } });
        expect(release.status()).toBe(200);
        expect(await release.json()).toMatchObject({ mode: 'clean', release: 'v1.0' });

        const standard = await own.patch(SANDBOX, { data: { mode: 'standard' } });
        expect(standard.status()).toBe(200);
        expect(await standard.json()).toMatchObject({ mode: 'standard' });

        const reset = await own.post(`${SANDBOX}/reset`);
        expect(reset.status()).toBe(200);
        expectSchema(await reset.json(), 'SandboxDto');

        const products = await own.get('/torra/api/products');
        const list = (await products.json()) as ProductListDto;
        expect(products.status()).toBe(200);
        expect(list.products.map((product) => product.id).sort()).toEqual(
          coffees.map((coffee) => coffee.id).sort(),
        );
      } finally {
        await own.dispose();
      }
    } finally {
      await anonymous.dispose();
      await releaseIfCreated(id);
    }
  },
);
