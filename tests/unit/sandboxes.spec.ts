import { expect, test } from '@playwright/test';
import {
  createCleanSandbox,
  makeClean,
  pickSandbox,
  releaseAllSandboxes,
  releaseSandbox,
} from '../../src/api/sandboxes.js';
import { requireCleanKey, torraUrl } from '../../src/env.js';

interface Reply {
  status: number;
  body?: unknown;
}
interface Call {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: unknown;
  signal: AbortSignal | null | undefined;
}

const BASE = 'https://example.test';

function fakeFetch(post: Reply | Error, patch: Reply | Error = { status: 200, body: {} }) {
  const calls: Call[] = [];
  const fetchFn = ((url: string, init: RequestInit) => {
    const method = init.method ?? 'GET';
    calls.push({
      method,
      url,
      headers: (init.headers ?? {}) as Record<string, string>,
      body: typeof init.body === 'string' ? JSON.parse(init.body) : undefined,
      signal: init.signal,
    });
    const reply = method === 'POST' ? post : patch;
    if (reply instanceof Error) return Promise.reject(reply);
    return Promise.resolve(new Response(JSON.stringify(reply.body), { status: reply.status }));
  }) as typeof fetch;
  return { fetchFn, calls };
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
    const { fetchFn } = fakeFetch({
      status: 429,
      body: { error: { code: 'rate_limited', message: 'slow down' } },
    });

    await expect(createCleanSandbox('k', BASE, fetchFn)).rejects.toThrow(
      /10 new sandboxes an hour/,
    );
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
    const { fetchFn, calls } = fakeFetch(
      { status: 201, body: { ...sandbox, mode: 'standard' } },
      { status: 200, body: sandbox },
    );

    const result = await createCleanSandbox('secret-key', `${BASE}/`, fetchFn);

    expect(result).toEqual(sandbox);
    const patch = calls.find((call) => call.method === 'PATCH');
    expect(patch?.url).toBe(`${BASE}/torra/api/sandbox`);
    expect(patch?.headers).toMatchObject({
      'X-Torra-Sandbox': 'sb-1',
      'X-Torra-Clean-Key': 'secret-key',
    });
    expect(patch?.body).toEqual({ mode: 'clean', release: 'v1.0' });
  },
);

test(
  'createCleanSandbox sends no clean key in the POST that creates the sandbox',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { fetchFn, calls } = fakeFetch({ status: 201, body: { id: 'sb-1' } });

    await createCleanSandbox('secret-key', BASE, fetchFn);

    const post = calls.find((call) => call.method === 'POST');
    expect(JSON.stringify(post?.headers ?? {}).toLowerCase()).not.toContain('clean-key');
  },
);

test(
  'makeClean sends the key and mode clean for that sandbox only',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const sandbox = { id: 'sb-1', release: 'v1.0', mode: 'clean', createdAt: '2026-01-01' };
    const { fetchFn, calls } = fakeFetch({ status: 201 }, { status: 200, body: sandbox });

    const result = await makeClean('sb-1', 'secret-key', `${BASE}/`, fetchFn);

    expect(result).toEqual(sandbox);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.method).toBe('PATCH');
    expect(calls[0]?.url).toBe(`${BASE}/torra/api/sandbox`);
    expect(calls[0]?.headers).toMatchObject({
      'X-Torra-Sandbox': 'sb-1',
      'X-Torra-Clean-Key': 'secret-key',
    });
    expect(calls[0]?.body).toEqual({ mode: 'clean', release: 'v1.0' });
  },
);

test(
  'makeClean never puts the key or the id in an error',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const key = 'super-secret-key-value';
    const id = 'sb-secret-id';
    const networkError = new Error(`connect failed, headers: X-Torra-Clean-Key: ${key} ${id}`);
    const failing = [
      fakeFetch({ status: 201 }, networkError).fetchFn,
      fakeFetch(
        { status: 201 },
        { status: 403, body: { error: { code: 'clean_key_required', message: `${key} ${id}` } } },
      ).fetchFn,
    ];

    for (const fetchFn of failing) {
      const error: unknown = await makeClean(id, key, BASE, fetchFn).catch(
        (caught: unknown) => caught,
      );
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).not.toContain(key);
      expect((error as Error).message).not.toContain(id);
      expect((error as Error).cause).toBeUndefined();
    }
  },
);

test(
  'releaseSandbox switches the sandbox to standard mode without the clean key',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { fetchFn, calls } = fakeFetch({ status: 201 }, { status: 200, body: {} });

    await releaseSandbox('sb-1', `${BASE}/`, fetchFn);

    expect(calls).toHaveLength(1);
    expect(calls[0]?.method).toBe('PATCH');
    expect(calls[0]?.url).toBe(`${BASE}/torra/api/sandbox`);
    expect(calls[0]?.headers).toMatchObject({ 'X-Torra-Sandbox': 'sb-1' });
    expect(JSON.stringify(calls[0]?.headers).toLowerCase()).not.toContain('clean-key');
    expect(calls[0]?.body).toEqual({ mode: 'standard' });
    expect(calls[0]?.signal).toBeInstanceOf(AbortSignal);
  },
);

test(
  'releaseSandbox never puts the id or anything secret in an error message',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const id = 'sb-secret-id';
    const networkError = new Error(`connect failed, headers: X-Torra-Sandbox: ${id}`);
    const failing = [
      { fetchFn: fakeFetch({ status: 201 }, networkError).fetchFn, message: /network error/ },
      {
        fetchFn: fakeFetch(
          { status: 201 },
          { status: 500, body: { error: { code: 'boom', message: id } } },
        ).fetchFn,
        message: /500/,
      },
    ];

    for (const { fetchFn, message } of failing) {
      const error: unknown = await releaseSandbox(id, BASE, fetchFn).catch(
        (caught: unknown) => caught,
      );
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).toMatch(message);
      expect((error as Error).message).not.toContain(id);
      expect((error as Error).cause).toBeUndefined();
    }
  },
);

test(
  'releaseAllSandboxes tries every sandbox and counts the failures without naming them',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const calls: string[] = [];
    const replies: Record<string, () => Promise<Response>> = {
      'sb-a': () => Promise.resolve(new Response('{}', { status: 502 })),
      'sb-b': () => Promise.reject(new Error('headers: sb-b')),
      'sb-c': () => Promise.resolve(new Response('{}', { status: 200 })),
    };
    const fetchFn = ((_url: string, init: RequestInit) => {
      const id = (init.headers as Record<string, string>)['X-Torra-Sandbox'] as string;
      calls.push(id);
      return (replies[id] as () => Promise<Response>)();
    }) as typeof fetch;

    const error: unknown = await releaseAllSandboxes(['sb-a', 'sb-b', 'sb-c'], BASE, fetchFn).catch(
      (caught: unknown) => caught,
    );

    expect(calls).toEqual(['sb-a', 'sb-b', 'sb-c']);
    expect(error).toBeInstanceOf(Error);
    const message = (error as Error).message;
    expect(message).toMatch(/2 of 3 sandboxes/);
    expect(message).toContain('502');
    expect(message).toContain('network error');
    expect(message).not.toMatch(/sb-/);
  },
);

test(
  'releaseAllSandboxes resolves when every sandbox is switched back',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { fetchFn } = fakeFetch({ status: 201 }, { status: 200, body: {} });

    await expect(releaseAllSandboxes(['sb-a', 'sb-b'], BASE, fetchFn)).resolves.toBeUndefined();
  },
);

test(
  'createCleanSandbox reports the status and error code of other failures',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { fetchFn } = fakeFetch({ status: 500, body: { error: { code: 'boom', message: 'x' } } });

    await expect(createCleanSandbox('k', BASE, fetchFn)).rejects.toThrow(/500.*boom/);
  },
);

test(
  'createCleanSandbox never puts the key in an error message',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const key = 'super-secret-key-value';
    const created = { status: 201, body: { id: 'sb-1' } };
    const networkError = new Error(`connect failed, headers: X-Torra-Clean-Key: ${key}`);
    const failing = [
      fakeFetch(networkError).fetchFn,
      fakeFetch(created, networkError).fetchFn,
      fakeFetch(created, { status: 500, body: { error: { code: 'boom', message: key } } }).fetchFn,
    ];

    for (const fetchFn of failing) {
      const error: unknown = await createCleanSandbox(key, BASE, fetchFn).catch(
        (caught: unknown) => caught,
      );
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).not.toContain(key);
      expect((error as Error).cause).toBeUndefined();
    }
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

test(
  'createCleanSandbox reports the new id before it switches the sandbox to clean',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { fetchFn, calls } = fakeFetch({ status: 201, body: { id: 'sb-new' } });
    const seen: string[] = [];

    await createCleanSandbox('k', BASE, fetchFn, (id) => {
      seen.push(`${id} after ${calls.length} calls`);
    });

    expect(seen).toEqual(['sb-new after 1 calls']);
  },
);

test(
  'createCleanSandbox gives every request a timeout and says "timed out" without the id or key',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const timeout = new DOMException('The operation timed out.', 'TimeoutError');
    const { fetchFn, calls } = fakeFetch({ status: 201, body: { id: 'sb-secret-id' } }, timeout);

    const error: unknown = await createCleanSandbox('secret-key', BASE, fetchFn).catch(
      (caught: unknown) => caught,
    );

    expect(calls.map((call) => call.signal instanceof AbortSignal)).toEqual([true, true]);
    expect((error as Error).message).toBe('PATCH /torra/api/sandbox failed: timed out');
  },
);

function releaseReply(status: number, text: string) {
  return (() => Promise.resolve(new Response(text, { status }))) as unknown as typeof fetch;
}

test(
  'release counts only a 401 with the code sandbox_expired as released',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const expired = releaseReply(401, JSON.stringify({ error: { code: 'sandbox_expired' } }));

    await expect(releaseSandbox('sb-1', BASE, expired)).resolves.toBeUndefined();
  },
);

for (const [name, status, text] of [
  ['a 401 with another code', 401, JSON.stringify({ error: { code: 'sandbox_required' } })],
  ['a 401 with a body that is not JSON', 401, '<html>sb-secret-id</html>'],
  ['a 404', 404, JSON.stringify({ error: { code: 'sandbox_expired' } })],
] as const) {
  test(
    `release fails on ${name}, naming only the status`,
    { tag: ['@regression', '@unit', '@p1', '@automated'] },
    async () => {
      const error: unknown = await releaseSandbox(
        'sb-secret-id',
        BASE,
        releaseReply(status, text),
      ).catch((caught: unknown) => caught);

      expect((error as Error).message).toBe(
        `Switching a sandbox back to standard mode failed: HTTP ${status}`,
      );
    },
  );
}
