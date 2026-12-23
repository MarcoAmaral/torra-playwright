import { expectSchema } from '../../src/api/schema-check.js';
import { BASE_URL } from '../../src/env.js';
import { expect, test } from '../../src/fixtures.js';

const valid = {
  name: 'Ana Souza',
  email: 'ana@example.com',
  subject: 'Wholesale',
  message: 'Do you sell 5 kg bags?',
};
type Field = keyof typeof valid;
const fields = Object.keys(valid) as Field[];

// ana@<labels of at most 63 characters, joined by dots>.com, `length` characters in all.
function emailOfLength(length: number): string {
  let left = length - 'ana@'.length - '.com'.length;
  const labels: string[] = [];
  while (left > 0) {
    const size = Math.min(63, left);
    labels.push('a'.repeat(size));
    left -= size + 1;
  }
  return `ana@${labels.join('.')}.com`;
}

test(
  'TC-TORRA-170 a valid message is received',
  { tag: ['@smoke', '@api', '@p0', '@automated', '@contact'] },
  async ({ api }) => {
    const response = await api.post('/torra/api/contact', { data: valid });

    expect(response.status()).toBe(201);
    expectSchema(await response.json(), 'ContactReceiptDto');
  },
);

for (const field of fields) {
  test(
    `TC-TORRA-171 missing field is refused: ${field}`,
    { tag: ['@regression', '@api', '@p1', '@automated', '@contact'] },
    async ({ api }) => {
      const data: Partial<typeof valid> = { ...valid };
      delete data[field];

      const response = await api.post('/torra/api/contact', { data });

      expect(response.status()).toBe(400);
    },
  );
}

for (const field of fields) {
  test(
    `TC-TORRA-172 blank field is refused: ${field}`,
    { tag: ['@regression', '@api', '@p2', '@automated', '@contact'] },
    async ({ api }) => {
      const response = await api.post('/torra/api/contact', { data: { ...valid, [field]: '   ' } });

      expect(response.status()).toBe(400);
    },
  );
}

const limits: { field: Field; max: number }[] = [
  { field: 'name', max: 100 },
  { field: 'email', max: 254 },
  { field: 'subject', max: 150 },
  { field: 'message', max: 2000 },
];

function valueOfLength(field: Field, length: number): string {
  return field === 'email' ? emailOfLength(length) : 'a'.repeat(length);
}

for (const { field, max } of limits) {
  for (const [length, status] of [
    [max, 201],
    [max + 1, 400],
  ] as const) {
    test(
      `TC-TORRA-173 ${field} of ${length} characters is answered ${status}`,
      { tag: ['@regression', '@api', '@p1', '@automated', '@contact'] },
      async ({ api }) => {
        const value = valueOfLength(field, length);
        expect(value).toHaveLength(length);

        const response = await api.post('/torra/api/contact', {
          data: { ...valid, [field]: value },
        });

        expect(response.status()).toBe(status);
      },
    );
  }
}

for (const email of ['ana', 'ana@', '@example.com']) {
  test(
    `TC-TORRA-174 malformed email is refused: ${email}`,
    { tag: ['@regression', '@api', '@p1', '@automated', '@contact'] },
    async ({ api }) => {
      const response = await api.post('/torra/api/contact', { data: { ...valid, email } });

      expect(response.status()).toBe(400);
    },
  );
}

test(
  'TC-TORRA-175 a message without a sandbox is refused',
  { tag: ['@regression', '@api', '@p2', '@automated', '@contact'] },
  async ({ playwright }) => {
    const bare = await playwright.request.newContext({ baseURL: BASE_URL });
    try {
      const response = await bare.post('/torra/api/contact', { data: valid });
      const body = (await response.json()) as { error: { code: string } };

      expect(response.status()).toBe(401);
      expect(body.error.code).toBe('sandbox_required');
    } finally {
      await bare.dispose();
    }
  },
);
