import { errorCode } from '../../src/api/error-code.js';
import { randomUUID } from 'node:crypto';
import { POOL_ENV } from '../../src/api/sandboxes.js';
import { expectSchema } from '../../src/api/schema-check.js';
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
    expect({ mode: body.mode, release: body.release }).toEqual({ mode: 'clean', release: 'v1.0' });
  },
);

test(
  'TC-TORRA-122 a pool sandbox matches the schema',
  { tag: ['@regression', '@api', '@p2', '@automated', '@sandbox'] },
  async ({ api }) => {
    const response = await api.get('/torra/api/sandbox');
    const body = (await response.json()) as SandboxDto;

    expect(response.status()).toBe(200);
    expectSchema(body, 'SandboxDto');
  },
);

test(
  'TC-TORRA-125 the header wins over the cookie',
  { tag: ['@regression', '@api', '@p2', '@automated', '@sandbox'] },
  async ({ newClient, sandbox }) => {
    const pool = (process.env[POOL_ENV] ?? '').split(',').filter(Boolean);
    const other = pool.find((id) => id !== sandbox);
    expect(other, 'the pool needs a second sandbox').toBeDefined();
    const client = await newClient({
      'X-Torra-Sandbox': sandbox,
      Cookie: `torra_sandbox=${other}`,
    });

    const response = await client.get('/torra/api/sandbox');
    const body = (await response.json()) as SandboxDto;

    expect(response.status()).toBe(200);
    expect(body.id === sandbox, 'GET /sandbox answers for the header sandbox').toBe(true);
  },
);

for (const [label, id] of [
  ['a random UUID', randomUUID()],
  ['not-a-uuid', 'not-a-uuid'],
] as const) {
  test(
    `TC-TORRA-126 an unknown sandbox id is refused: ${label}`,
    { tag: ['@regression', '@api', '@p2', '@automated', '@sandbox'] },
    async ({ newClient }) => {
      const client = await newClient({ 'X-Torra-Sandbox': id });

      const response = await client.get('/torra/api/sandbox');
      const code = await errorCode(response);

      expect(response.status()).toBe(401);
      expect(code).toBe('sandbox_expired');
    },
  );
}

test(
  'TC-TORRA-127 the catalogue needs a sandbox',
  { tag: ['@regression', '@api', '@p2', '@automated', '@sandbox'] },
  async ({ newClient }) => {
    const client = await newClient();

    const response = await client.get('/torra/api/products');
    const code = await errorCode(response);

    expect(response.status()).toBe(401);
    expect(code).toBe('sandbox_required');
  },
);
