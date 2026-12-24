import { expect, test } from '@playwright/test';
import { collectionDrift, requestKeys } from '../../src/postman/collection.js';
import { newmanSession } from '../../src/postman/session.js';

function request(method: string, path: string[]) {
  return { name: `${method} ${path.join('/')}`, request: { method, url: { path } } };
}

const collection = {
  item: [
    { name: 'products', item: [request('GET', ['torra', 'api', 'products', ':id'])] },
    { name: 'contact', item: [request('POST', ['torra', 'api', 'contact'])] },
  ],
};

test(
  'requestKeys lists method and path of every request',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    expect(requestKeys(collection)).toEqual([
      'GET /torra/api/products/:id',
      'POST /torra/api/contact',
    ]);
  },
);

test(
  'collectionDrift is empty for the same requests in another order',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const reordered = { item: [...collection.item].reverse() };

    expect(collectionDrift(collection, reordered)).toEqual([]);
  },
);

test(
  'collectionDrift names an added and a removed request',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  () => {
    const live = {
      item: [
        { name: 'products', item: [request('GET', ['torra', 'api', 'products', ':id'])] },
        { name: 'health', item: [request('GET', ['torra', 'api', 'health'])] },
      ],
    };

    expect(collectionDrift(collection, live)).toEqual([
      "Torra's Postman collection adds GET /torra/api/health",
      "Torra's Postman collection no longer has POST /torra/api/contact",
    ]);
  },
);

const sandbox = {
  id: 'sandbox-1',
  release: 'v1.0',
  mode: 'clean',
  createdAt: '2026-12-23T00:00:00Z',
} as const;

function fakeSession(run: (id: string) => Promise<{ failures: number }>) {
  const released: string[] = [];
  const removed: string[] = [];
  const marked: string[] = [];
  const runArgs: string[] = [];
  const deps = {
    create: () => Promise.resolve(sandbox),
    run: (...args: string[]) => {
      runArgs.push(...args);
      return run(args[0] as string);
    },
    release: (id: string) => {
      released.push(id);
      return Promise.resolve();
    },
    removeReports: () => {
      removed.push('newman');
    },
    markFailed: (id: string) => {
      marked.push(id);
    },
  };
  return { deps, released, removed, marked, runArgs };
}

test(
  'newmanSession passes only the sandbox id to Newman',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const key = 'test-key-not-real';
    const { deps, runArgs } = fakeSession(() => Promise.resolve({ failures: 0 }));

    await newmanSession(deps);

    expect(runArgs).toEqual(['sandbox-1']);
    expect(JSON.stringify(runArgs)).not.toContain(key);
  },
);

test(
  'newmanSession releases the sandbox and returns 1 when Newman reports failures',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { deps, released } = fakeSession(() => Promise.resolve({ failures: 2 }));

    expect(await newmanSession(deps)).toBe(1);
    expect(released).toEqual(['sandbox-1']);
  },
);

test(
  'newmanSession releases the sandbox and returns 1 when Newman throws',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { deps, released } = fakeSession(() => Promise.reject(new Error('boom')));

    expect(await newmanSession(deps)).toBe(1);
    expect(released).toEqual(['sandbox-1']);
  },
);

test(
  'newmanSession returns 0 when every Postman test passes',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { deps, released } = fakeSession(() => Promise.resolve({ failures: 0 }));

    expect(await newmanSession(deps)).toBe(0);
    expect(released).toEqual(['sandbox-1']);
  },
);

test(
  'newmanSession withholds the reports and returns 1 when the sandbox cannot be released',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { deps, removed, marked } = fakeSession(() => Promise.resolve({ failures: 0 }));
    deps.release = () =>
      Promise.reject(new Error('Switching a sandbox back to standard mode failed: HTTP 500'));

    expect(await newmanSession(deps)).toBe(1);
    expect(removed).toEqual(['newman']);
    expect(marked).toEqual(['sandbox-1']);
  },
);

test(
  'newmanSession keeps the reports when the sandbox is released',
  { tag: ['@regression', '@unit', '@p1', '@automated'] },
  async () => {
    const { deps, removed, marked } = fakeSession(() => Promise.resolve({ failures: 1 }));

    await newmanSession(deps);

    expect(removed).toEqual([]);
    expect(marked).toEqual([]);
  },
);
