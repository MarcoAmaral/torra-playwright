import type { APIRequestContext } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { createCleanSandbox, pickSandbox } from '../../src/api/sandboxes.js';
import { requireCleanKey, torraUrl } from '../../src/env.js';

interface Reply {
  status: number;
  body?: unknown;
}
interface Call {
  url: string;
  options?: { headers?: Record<string, string>; data?: unknown };
}

function withoutCleanKey(run: () => void) {
  const saved = process.env.TORRA_CLEAN_KEY;
  delete process.env.TORRA_CLEAN_KEY;
  try {
    run();
  } finally {
    if (saved !== undefined) process.env.TORRA_CLEAN_KEY = saved;
  }
}

function fakeRequest(post: Reply, patch: Reply = { status: 200, body: {} }) {
  const calls: { post: Call[]; patch: Call[] } = { post: [], patch: [] };
  const respond = (reply: Reply) => ({
    status: () => reply.status,
    ok: () => reply.status >= 200 && reply.status < 300,
    json: () => Promise.resolve(reply.body),
  });
  const request = {
    post: (url: string, options?: Call['options']) => {
      calls.post.push({ url, options });
      return Promise.resolve(respond(post));
    },
    patch: (url: string, options?: Call['options']) => {
      calls.patch.push({ url, options });
      return Promise.resolve(respond(patch));
    },
  } as unknown as APIRequestContext;
  return { request, calls };
}

test(
  'requireCleanKey explains what to set when the key is missing',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    withoutCleanKey(() => {
      expect(() => requireCleanKey()).toThrow(/Set TORRA_CLEAN_KEY/);
    });
  },
);

test(
  'createCleanSandbox names the hourly limit when the create is refused with 429',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { request } = fakeRequest({
      status: 429,
      body: { error: { code: 'rate_limited', message: 'slow down' } },
    });

    await expect(createCleanSandbox(request, 'k')).rejects.toThrow(/10 new sandboxes an hour/);
  },
);

test(
  'createCleanSandbox sends the key and the clean v1.0 body in the PATCH',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const sandbox = {
      id: 'sb-1',
      release: 'v1.0',
      mode: 'clean',
      createdAt: '2026-01-01T00:00:00Z',
    };
    const { request, calls } = fakeRequest(
      { status: 201, body: { ...sandbox, mode: 'standard' } },
      { status: 200, body: sandbox },
    );

    const result = await createCleanSandbox(request, 'secret-key');

    expect(result).toEqual(sandbox);
    expect(calls.patch).toHaveLength(1);
    expect(calls.patch[0]?.url).toBe('/torra/api/sandbox');
    expect(calls.patch[0]?.options?.headers).toMatchObject({
      'X-Torra-Sandbox': 'sb-1',
      'X-Torra-Clean-Key': 'secret-key',
    });
    expect(calls.patch[0]?.options?.data).toEqual({ mode: 'clean', release: 'v1.0' });
  },
);

test(
  'createCleanSandbox reports the status and error code of other failures',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { request } = fakeRequest({
      status: 500,
      body: { error: { code: 'boom', message: 'x' } },
    });

    await expect(createCleanSandbox(request, 'k')).rejects.toThrow(/500.*boom/);
  },
);

test(
  'pickSandbox gives the same sandbox for the same test id',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const pool = ['a', 'b', 'c'];

    expect(pickSandbox(pool, 'test-1')).toBe(pickSandbox(pool, 'test-1'));
  },
);

test(
  'pickSandbox spreads different test ids over the whole pool',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const pool = ['a', 'b', 'c'];
    const ids = Array.from({ length: 30 }, (_, i) => `test-${i}`);

    const reached = new Set(ids.map((id) => pickSandbox(pool, id)));

    expect(reached).toEqual(new Set(pool));
  },
);

test(
  'pickSandbox rejects an empty pool',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    expect(() => pickSandbox([], 'x')).toThrow();
  },
);

test(
  'torraUrl joins the base URL without doubling the slash',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    expect(torraUrl('/torra/api/health', 'https://example.test/')).toBe(
      'https://example.test/torra/api/health',
    );
  },
);
