import { errorCode } from '../../src/api/error-code.js';
import { coffees } from '../../src/catalogue.js';
import type { components } from '../../src/api/schema.js';
import { expectSchema } from '../../src/api/schema-check.js';
import { makeClean } from '../../src/api/sandboxes.js';
import { requireCleanKey } from '../../src/env.js';
import { expect, test } from '../../src/fixtures.js';
import { releaseAndMark } from '../../src/release-marker.js';

type SandboxDto = components['schemas']['SandboxDto'];
type ProductListDto = components['schemas']['ProductListDto'];

const SANDBOX = '/torra/api/sandbox';

// A sandbox id works as a credential, so assertions compare these fields and never the whole DTO.
const modeAndRelease = ({ mode, release }: SandboxDto) => ({ mode, release });

async function releaseIfCreated(id: string | undefined): Promise<void> {
  if (id) await releaseAndMark([id]);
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
    expect(await errorCode(response)).toBe('clean_key_required');
  },
);

test(
  'TC-TORRA-123 a sandbox through its lifecycle',
  { tag: ['@regression', '@api', '@p1', '@automated', '@sandbox'] },
  async ({ newClient }) => {
    const key = requireCleanKey();
    const anonymous = await newClient();
    let id: string | undefined;
    try {
      const created = await anonymous.post(SANDBOX);
      expect(created.status()).toBe(201);
      const sandbox = (await created.json()) as SandboxDto;
      expectSchema(sandbox, 'SandboxDto');
      id = sandbox.id;
      expect(modeAndRelease(sandbox)).toEqual({ mode: 'standard', release: 'v1.0' });

      const own = await newClient({ 'X-Torra-Sandbox': id });
      const refused = await own.patch(SANDBOX, { data: { mode: 'clean' } });
      expect(refused.status()).toBe(403);
      expect(await errorCode(refused)).toBe('clean_key_required');

      expect((await makeClean(id, key)).mode).toBe('clean');

      const release = await own.patch(SANDBOX, { data: { release: 'v1.0' } });
      expect(release.status()).toBe(200);
      const releaseBody = (await release.json()) as SandboxDto;
      expectSchema(releaseBody, 'SandboxDto');
      expect(modeAndRelease(releaseBody)).toEqual({ mode: 'clean', release: 'v1.0' });

      const standard = await own.patch(SANDBOX, { data: { mode: 'standard' } });
      expect(standard.status()).toBe(200);
      const standardBody = (await standard.json()) as SandboxDto;
      expectSchema(standardBody, 'SandboxDto');
      expect(standardBody.mode).toBe('standard');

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
      await releaseIfCreated(id);
    }
  },
);
